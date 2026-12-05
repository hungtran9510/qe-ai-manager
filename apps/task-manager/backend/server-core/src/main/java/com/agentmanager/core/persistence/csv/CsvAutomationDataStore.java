package com.agentmanager.core.persistence.csv;

import com.agentmanager.core.domain.AutomationJob;
import com.agentmanager.core.domain.AutomationJobStatus;
import com.agentmanager.core.domain.AutomationRun;
import com.agentmanager.core.domain.AutomationRunStatus;
import com.agentmanager.core.domain.ManualTask;
import com.agentmanager.core.persistence.AutomationDataStore;
import java.io.IOException;
import java.io.Reader;
import java.io.Writer;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import java.util.stream.Collectors;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVPrinter;
import org.apache.commons.csv.CSVRecord;

public class CsvAutomationDataStore implements AutomationDataStore {

    private static final String[] RUN_HEADERS = {
            "id",
            "title",
            "repoUrl",
            "objective",
            "repoDescription",
            "expectedResult",
            "status",
            "createdAt",
            "updatedAt"
    };

    private static final String[] JOB_HEADERS = {
            "id",
            "runId",
            "jobIdentifier",
            "title",
            "description",
            "status",
            "createdAt",
            "updatedAt"
    };

    private static final String[] TASK_HEADERS = {
            "id",
            "runId",
            "jobId",
            "sequenceIndex",
            "startingStep",
            "finalStep",
            "instructions",
            "createdAt",
            "updatedAt"
    };

    private final Path dataDirectory;
    private final Path runsFile;
    private final Path jobsFile;
    private final Path tasksFile;
    private final ReadWriteLock lock = new ReentrantReadWriteLock();

    private final CSVFormat runCsvFormat = CSVFormat.DEFAULT.builder()
            .setHeader(RUN_HEADERS)
            .setSkipHeaderRecord(true)
            .setIgnoreEmptyLines(true)
            .build();

    private final CSVFormat jobCsvFormat = CSVFormat.DEFAULT.builder()
            .setHeader(JOB_HEADERS)
            .setSkipHeaderRecord(true)
            .setIgnoreEmptyLines(true)
            .build();

    private final CSVFormat taskCsvFormat = CSVFormat.DEFAULT.builder()
            .setHeader(TASK_HEADERS)
            .setSkipHeaderRecord(true)
            .setIgnoreEmptyLines(true)
            .build();

    public CsvAutomationDataStore(Path dataDirectory) throws IOException {
        this.dataDirectory = Objects.requireNonNull(dataDirectory, "dataDirectory");
        this.runsFile = dataDirectory.resolve("automation_runs.csv");
        this.jobsFile = dataDirectory.resolve("automation_jobs.csv");
        this.tasksFile = dataDirectory.resolve("manual_tasks.csv");
        initializeFiles();
    }

    private void initializeFiles() throws IOException {
        Files.createDirectories(dataDirectory);
        initializeFileWithHeader(runsFile, RUN_HEADERS);
        initializeFileWithHeader(jobsFile, JOB_HEADERS);
        initializeFileWithHeader(tasksFile, TASK_HEADERS);
    }

    private void initializeFileWithHeader(Path file, String[] header) throws IOException {
        if (Files.notExists(file) || Files.size(file) == 0) {
            try (Writer writer = Files.newBufferedWriter(file); CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT)) {
                printer.printRecord((Object[]) header);
            }
        }
    }

    @Override
    public AutomationRun createRun(AutomationRun run) throws IOException {
        lock.writeLock().lock();
        try {
            List<AutomationRun> runs = readRunsInternal();
            runs.add(run);
            writeRuns(runs);
            return run;
        } finally {
            lock.writeLock().unlock();
        }
    }

    @Override
    public List<AutomationRun> findAllRuns() throws IOException {
        lock.readLock().lock();
        try {
            return readRunsInternal();
        } finally {
            lock.readLock().unlock();
        }
    }

    @Override
    public Optional<AutomationRun> findRunById(String runId) throws IOException {
        return findAllRuns().stream()
                .filter(run -> run.id().equals(runId))
                .findFirst();
    }

    @Override
    public AutomationRun updateRunStatus(String runId, AutomationRunStatus status) throws IOException {
        lock.writeLock().lock();
        try {
            List<AutomationRun> runs = readRunsInternal();
            AutomationRun updated = null;
            List<AutomationRun> updatedRuns = new ArrayList<>(runs.size());
            Instant now = Instant.now();
            for (AutomationRun run : runs) {
                if (run.id().equals(runId)) {
                    updated = run.withStatus(status, now);
                    updatedRuns.add(updated);
                } else {
                    updatedRuns.add(run);
                }
            }
            if (updated == null) {
                throw new IllegalArgumentException("Run not found: " + runId);
            }
            writeRuns(updatedRuns);
            return updated;
        } finally {
            lock.writeLock().unlock();
        }
    }

    @Override
    public List<AutomationJob> createJobs(List<AutomationJob> jobs) throws IOException {
        lock.writeLock().lock();
        try {
            List<AutomationJob> existing = readJobsInternal();
            existing.addAll(jobs);
            writeJobs(existing);
            return jobs;
        } finally {
            lock.writeLock().unlock();
        }
    }

    @Override
    public List<AutomationJob> findJobsByRunId(String runId) throws IOException {
        lock.readLock().lock();
        try {
            return readJobsInternal().stream()
                    .filter(job -> job.runId().equals(runId))
                    .collect(Collectors.toList());
        } finally {
            lock.readLock().unlock();
        }
    }

    @Override
    public Optional<AutomationJob> findJobById(String jobId) throws IOException {
        return readJobsInternal().stream()
                .filter(job -> job.id().equals(jobId))
                .findFirst();
    }

    @Override
    public AutomationJob updateJobStatus(String jobId, AutomationJobStatus status) throws IOException {
        lock.writeLock().lock();
        try {
            List<AutomationJob> jobs = readJobsInternal();
            AutomationJob updated = null;
            List<AutomationJob> updatedJobs = new ArrayList<>(jobs.size());
            Instant now = Instant.now();
            for (AutomationJob job : jobs) {
                if (job.id().equals(jobId)) {
                    updated = job.withStatus(status, now);
                    updatedJobs.add(updated);
                } else {
                    updatedJobs.add(job);
                }
            }
            if (updated == null) {
                throw new IllegalArgumentException("Job not found: " + jobId);
            }
            writeJobs(updatedJobs);
            return updated;
        } finally {
            lock.writeLock().unlock();
        }
    }

    @Override
    public List<ManualTask> createManualTasks(List<ManualTask> tasks) throws IOException {
        lock.writeLock().lock();
        try {
            List<ManualTask> existing = readManualTasksInternal();
            existing.addAll(tasks);
            writeManualTasks(existing);
            return tasks;
        } finally {
            lock.writeLock().unlock();
        }
    }

    @Override
    public List<ManualTask> findManualTasksByRunId(String runId) throws IOException {
        lock.readLock().lock();
        try {
            return readManualTasksInternal().stream()
                    .filter(task -> task.runId().equals(runId))
                    .collect(Collectors.toList());
        } finally {
            lock.readLock().unlock();
        }
    }

    @Override
    public Optional<ManualTask> findManualTaskById(String taskId) throws IOException {
        return readManualTasksInternal().stream()
                .filter(task -> task.id().equals(taskId))
                .findFirst();
    }

    @Override
    public ManualTask updateManualTask(ManualTask task) throws IOException {
        lock.writeLock().lock();
        try {
            List<ManualTask> tasks = readManualTasksInternal();
            boolean updated = false;
            List<ManualTask> updatedTasks = new ArrayList<>(tasks.size());
            for (ManualTask existing : tasks) {
                if (existing.id().equals(task.id())) {
                    updatedTasks.add(task);
                    updated = true;
                } else {
                    updatedTasks.add(existing);
                }
            }
            if (!updated) {
                throw new IllegalArgumentException("Task not found: " + task.id());
            }
            writeManualTasks(updatedTasks);
            return task;
        } finally {
            lock.writeLock().unlock();
        }
    }

    @Override
    public void deleteManualTask(String taskId) throws IOException {
        lock.writeLock().lock();
        try {
            List<ManualTask> tasks = readManualTasksInternal();
            List<ManualTask> remaining = tasks.stream()
                    .filter(task -> !task.id().equals(taskId))
                    .collect(Collectors.toList());
            if (remaining.size() == tasks.size()) {
                throw new IllegalArgumentException("Task not found: " + taskId);
            }
            writeManualTasks(remaining);
        } finally {
            lock.writeLock().unlock();
        }
    }

    private List<AutomationRun> readRunsInternal() throws IOException {
        if (Files.notExists(runsFile) || Files.size(runsFile) == 0) {
            return new ArrayList<>();
        }

        try (Reader reader = Files.newBufferedReader(runsFile);
             CSVParser parser = new CSVParser(reader, runCsvFormat)) {
            List<AutomationRun> result = new ArrayList<>();
            for (CSVRecord record : parser) {
                result.add(mapRun(record));
            }
            return result;
        }
    }

    private void writeRuns(List<AutomationRun> runs) throws IOException {
        try (Writer writer = Files.newBufferedWriter(runsFile);
             CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT)) {
            printer.printRecord((Object[]) RUN_HEADERS);
            for (AutomationRun run : runs) {
                printer.printRecord(
                        run.id(),
                        run.title(),
                        valueOrEmpty(run.repoUrl()),
                        valueOrEmpty(run.objective()),
                        valueOrEmpty(run.repoDescription()),
                        valueOrEmpty(run.expectedResult()),
                        run.status().name(),
                        run.createdAt().toString(),
                        run.updatedAt().toString()
                );
            }
        }
    }

    private List<AutomationJob> readJobsInternal() throws IOException {
        if (Files.notExists(jobsFile) || Files.size(jobsFile) == 0) {
            return new ArrayList<>();
        }

        try (Reader reader = Files.newBufferedReader(jobsFile);
             CSVParser parser = new CSVParser(reader, jobCsvFormat)) {
            List<AutomationJob> result = new ArrayList<>();
            for (CSVRecord record : parser) {
                result.add(mapJob(record));
            }
            return result;
        }
    }

    private void writeJobs(List<AutomationJob> jobs) throws IOException {
        try (Writer writer = Files.newBufferedWriter(jobsFile);
             CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT)) {
            printer.printRecord((Object[]) JOB_HEADERS);
            for (AutomationJob job : jobs) {
                printer.printRecord(
                        job.id(),
                        job.runId(),
                        job.jobIdentifier(),
                        job.title(),
                        valueOrEmpty(job.description()),
                        job.status().name(),
                        job.createdAt().toString(),
                        job.updatedAt().toString()
                );
            }
        }
    }

    private List<ManualTask> readManualTasksInternal() throws IOException {
        if (Files.notExists(tasksFile) || Files.size(tasksFile) == 0) {
            return new ArrayList<>();
        }

        try (Reader reader = Files.newBufferedReader(tasksFile);
             CSVParser parser = new CSVParser(reader, taskCsvFormat)) {
            List<ManualTask> result = new ArrayList<>();
            for (CSVRecord record : parser) {
                result.add(mapTask(record));
            }
            return result;
        }
    }

    private void writeManualTasks(List<ManualTask> tasks) throws IOException {
        try (Writer writer = Files.newBufferedWriter(tasksFile);
             CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT)) {
            printer.printRecord((Object[]) TASK_HEADERS);
            for (ManualTask task : tasks) {
                printer.printRecord(
                        task.id(),
                        task.runId(),
                        valueOrEmpty(task.jobId()),
                        task.sequenceIndex(),
                        valueOrEmpty(task.startingStep()),
                        valueOrEmpty(task.finalStep()),
                        valueOrEmpty(task.instructions()),
                        task.createdAt().toString(),
                        task.updatedAt().toString()
                );
            }
        }
    }

    private AutomationRun mapRun(CSVRecord record) {
        return new AutomationRun(
                record.get("id"),
                record.get("title"),
                emptyToNull(record.get("repoUrl")),
                emptyToNull(record.get("objective")),
                emptyToNull(record.get("repoDescription")),
                emptyToNull(record.get("expectedResult")),
                AutomationRunStatus.valueOf(record.get("status")),
                Instant.parse(record.get("createdAt")),
                Instant.parse(record.get("updatedAt"))
        );
    }

    private AutomationJob mapJob(CSVRecord record) {
        return new AutomationJob(
                record.get("id"),
                record.get("runId"),
                record.get("jobIdentifier"),
                record.get("title"),
                emptyToNull(record.get("description")),
                AutomationJobStatus.valueOf(record.get("status")),
                Instant.parse(record.get("createdAt")),
                Instant.parse(record.get("updatedAt"))
        );
    }

    private ManualTask mapTask(CSVRecord record) {
        return new ManualTask(
                record.get("id"),
                record.get("runId"),
                emptyToNull(record.get("jobId")),
                Integer.parseInt(record.get("sequenceIndex")),
                emptyToNull(record.get("startingStep")),
                emptyToNull(record.get("finalStep")),
                emptyToNull(record.get("instructions")),
                Instant.parse(record.get("createdAt")),
                Instant.parse(record.get("updatedAt"))
        );
    }

    private String valueOrEmpty(String value) {
        return value == null ? "" : value;
    }

    private String emptyToNull(String value) {
        return value == null || value.isBlank() ? null : value;
    }
}
