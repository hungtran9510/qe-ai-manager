rootProject.name = "agent-manager"

include(
    "server:core",
    "server:api",
    "server:testkits",
    "web"
)

enableFeaturePreview("TYPESAFE_PROJECT_ACCESSORS")
