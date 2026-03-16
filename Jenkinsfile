node('master') {
    def testsFailed = false

    try {
        stage('Checkout') {
            git branch: 'main',
                credentialsId: '5c07cb3c-2a41-4153-a1bc-d8f94a630ea7',
                url: 'https://github.com/Pago-Stargate/API-testing'
        }

        stage('Setup Node') {
            env.PATH = "${tool 'Node22'}/bin:${env.PATH}"
            sh 'node --version'
            sh 'npm --version'
        }

        stage('Install Dependencies') {
            sh 'npm install'
        }

        stage("Run ${params.group} test in ${params.env} environment") {
            sh 'rm -f test/.env'
            sh "npm run deploy:${params.app}:${params.env}"

            catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                sh "npm run test:${params.group}"
            }

            // Check if stage failed to set testsFailed flag for downstream reporting
            if (currentBuild.result == 'FAILURE') {
                testsFailed = true
            }
        }

        stage('Test Results') {
            echo "Publishing test results..."

            if (fileExists('reports/')) {
                // Publish HTML report for inline viewing in Jenkins
                publishHTML([
                    allowMissing: false,
                    alwaysLinkToLastBuild: true,
                    keepAll: false,
                    reportDir: 'reports',
                    reportFiles: 'test-report-*.html',
                    reportName: 'Test Results',
                    reportTitles: ''
                ])

                // Publish execution log for viewing
                publishHTML([
                    allowMissing: true,
                    alwaysLinkToLastBuild: true,
                    keepAll: false,
                    reportDir: 'reports',
                    reportFiles: 'test-execution.log',
                    reportName: 'Execution Log',
                    reportTitles: ''
                ])

                echo "✅ Test reports published successfully"
                echo "📊 View HTML report: Click 'Test Results' link in build sidebar"
                echo "📝 View execution log: Click 'Execution Log' link in build sidebar"

                // Send Slack notification
                def color = testsFailed ? 'danger' : 'good'
                def statusText = testsFailed ? '❌ Tests Failed' : '✅ Tests Passed'
                def testResultsUrl = "https://jenkins.diricrawls.ro/job/API-Tests/${env.BUILD_NUMBER}/Test_20Results/"
                def executionLogUrl = "https://jenkins.diricrawls.ro/job/API-Tests/${env.BUILD_NUMBER}/Execution_20Log/"

                def message = "${statusText}: ${params.group} tests in ${params.env} environment\n" +
                              "Build: #${env.BUILD_NUMBER}\n" +
                              "Execution Log: ${executionLogUrl}"

                slackSend(
                    channel: '#testing_room',
                    color: color,
                    message: message
                )

            } else {
                echo "❌ Reports directory not found"
                sh 'ls -la . || echo "Cannot list directory"'

                // Send Slack notification for missing reports
                slackSend(
                    channel: '#ipay2024',
                    color: 'warning',
                    message: "⚠️ Reports not found: ${params.group} tests in ${params.env} environment\nBuild: #${env.BUILD_NUMBER}\nView Build: ${env.BUILD_URL}"
                )
            }
        }

        if (testsFailed) {
            echo "❌ Tests failed - check test results"
        } else {
            echo "✅ Build completed successfully with all tests passing"
        }

    } catch (Exception e) {
        echo "❌ Build failed - check test results and logs"
        throw e
    } finally {
        echo "Pipeline execution completed"
    }
}
