plugins {
    `java-library`
}

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(21))
    }
}

dependencies {
    api(platform("org.springframework.boot:spring-boot-dependencies:3.3.5"))
    api("org.springframework.boot:spring-boot-starter-test")
    api("org.springframework.boot:spring-boot-starter-web")
    api("org.testcontainers:junit-jupiter:1.20.3")
    api("org.testcontainers:postgresql:1.20.3")
    api("io.rest-assured:rest-assured:5.5.0")
    api("io.cucumber:cucumber-java:7.18.1")
    api("io.cucumber:cucumber-spring:7.18.1")
    api("io.cucumber:cucumber-junit-platform-engine:7.18.1")
}
