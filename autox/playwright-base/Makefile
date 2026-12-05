# Makefile to replace batect functionality for autox
# This file replicates all batect tasks using direct Docker commands

# Docker Images (from batect.yml containers)
BUILD_ENV_IMAGE = nabxdocker-build.artifactory.aus.thenational.com/hungtran/hungtran-x-build-env:15.11.16
PLAYWRIGHT_ENV_IMAGE = nabxdocker-build.artifactory.aus.thenational.com/hungtran/autox-node-playwright-env:15.6.21

# Common Docker run options for build-env container
BUILD_ENV_DOCKER_OPTS = --rm \
	-v $(PWD):/code \
	-w /code \
	-e BRANCH_NAME="$(BRANCH_NAME)" \
	-e BUILD_ENVIRONMENT="$(BUILD_ENVIRONMENT)" \
	-e BUILD_NUMBER="$(BUILD_NUMBER)" \
	-e VERSION_TAG="$(SHORT_GIT_COMMIT)" \
	-e VERSION_ALIAS="$(VERSION_ALIAS)" \
	-e APP_NAME="$(APP_NAME)" \
	-e CHANGE_ID="$(CHANGE_ID)" \
	-e CLAIR_HOSTNAME="$(CLAIR_HOSTNAME)" \
	-e GH_USER="$(NPM_USERNAME)" \
	-e GH_TOKEN="$(GH_TOKEN)" \
	-e GH_EMAIL="$(GH_EMAIL)" \
	-e GIT_AUTHOR_NAME="$(NPM_USERNAME)" \
	-e GHE_API_URL="$(GHE_API_URL)" \
	-e GIT_AUTHOR_EMAIL="$(GH_EMAIL)" \
	-e GIT_COMMITTER_NAME="$(NPM_USERNAME)" \
	-e GIT_COMMITTER_EMAIL="$(GH_EMAIL)" \
	-e NPM_USERNAME="$(NPM_USERNAME)" \
	-e NPM_EMAIL="$(NPM_EMAIL)" \
	-e NPM_NAB_REGISTRY="$(NPM_NAB_REGISTRY)" \
	-e NPM_REGISTRY="$(NPM_REGISTRY)" \
	-e NPM_TOKEN="$(NPM_TOKEN)" \
	-e NPM_PASSWORD="$(NPM_PASSWORD)" \
	-e AUTOX_LAUNCHDARKLY_TOKEN="$(LAUNCH_DARKLY_API_KEY)" \
	-e LAUNCH_DARKLY_API_KEY="$(LAUNCH_DARKLY_API_KEY)" \
	-e BABEL_DISABLE_CACHE=true \
	-e HTTP_PROXY=$(http_proxy) \
	-e HTTPS_PROXY=$(https_proxy) \
	-e NO_PROXY="$(no_proxy)" \
	-e http_proxy=$(http_proxy) \
	-e https_proxy=$(https_proxy) \
	-e no_proxy=$(no_proxy)

# Common Docker run options for playwright-env container
PLAYWRIGHT_ENV_DOCKER_OPTS = --rm \
	-v $(PWD):/code \
	-w /code \
	-e BUILD_ENVIRONMENT="$(BUILD_ENVIRONMENT)" \
	-e VERSION_TAG="$(SHORT_GIT_COMMIT)" \
	-e VERSION_ALIAS="$(VERSION_ALIAS)" \
	-e APP_NAME="$(APP_NAME)" \
	-e API_UTIL_CLIENT_ID="$(API_UTIL_CLIENT_ID)" \
	-e API_UTIL_CLIENT_SECRET="$(API_UTIL_CLIENT_SECRET)" \
	-e AUTOX_LAUNCHDARKLY_TOKEN="$(LAUNCH_DARKLY_API_KEY)" \
	-e APPLITOOLS_API_KEY="$(APPLITOOLS_API_KEY)" \
	-e LAUNCH_DARKLY_API_KEY="$(LAUNCH_DARKLY_API_KEY)" \
	-e NABONE_TOKEN="$(NABONE_TOKEN)" \
	-e QTEST_TOKEN="$(QTEST_TOKEN)" \
	-e HTTP_PROXY=$(http_proxy) \
	-e HTTPS_PROXY=$(https_proxy) \
	-e NO_PROXY="$(no_proxy)" \
	-e http_proxy=$(http_proxy) \
	-e https_proxy=$(https_proxy) \
	-e no_proxy=$(no_proxy)

# Build environment tasks
.PHONY: init
init:
	@echo "Install all the packages"
	docker run $(BUILD_ENV_DOCKER_OPTS) $(BUILD_ENV_IMAGE) yarn run ci:init

# Playwright environment tasks
.PHONY: playwright
playwright:
	@echo "Running Playwright acceptance tests"
	docker run $(PLAYWRIGHT_ENV_DOCKER_OPTS) $(PLAYWRIGHT_ENV_IMAGE) yarn playwright:test
