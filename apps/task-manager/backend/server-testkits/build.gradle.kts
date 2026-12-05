plugins {
    `java-library`
}

dependencies {
    api(project(":server-core"))

    implementation("org.junit.jupiter:junit-jupiter-api:5.10.2")
    implementation("org.mockito:mockito-core:5.12.0")
}
