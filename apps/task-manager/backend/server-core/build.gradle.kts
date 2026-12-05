plugins {
    `java-library`
}

dependencies {
    api("org.apache.commons:commons-csv:1.10.0")

    testImplementation("org.junit.jupiter:junit-jupiter-api:5.10.2")
    testImplementation("org.assertj:assertj-core:3.25.3")
    testRuntimeOnly("org.junit.jupiter:junit-jupiter-engine:5.10.2")
}
