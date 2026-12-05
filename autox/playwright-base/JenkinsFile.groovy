env.SKIP_BUILD = "false"
pipeline {
  agent { label 'nodejs-agent' }
  environment {
    NABONE_TOKEN = credentials('NABONE_TOKEN')
  }
  stages {
    stage('Pre-check') {
      steps {
        sh 'git config --global --add safe.directory /code'
        checkSkip()
      }
    }
    stage('AutoX Playwright: install - build - test') {
      when { expression { return env.SKIP_BUILD == "false" } }
      steps {
        script {
          def envVars = sh(script: 'env', returnStdout: true).trim()
          withEnv(["AUTOX_JENKINS_ENV=${envVars}"]) {
            sh 'make playwright'
          }
        }
      }
    }
  }
  post {
    always {
      postProcess()
      cleanWs()
    }
  }
}

def checkSkip() {
  result = sh(script: "git log -1 | grep '.*\\[Skip CI\\].*'", returnStatus: true)
  if (result == 0) {
    echo "'[Skip CI] Bump versions' found in git commit message. Build not required."
    env.SKIP_BUILD = "true"
  }
}

def postProcess() {
  if (env.SKIP_BUILD == "true") {
    currentBuild.result = 'NOT_BUILT'
  }
}
