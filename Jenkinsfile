pipeline {
    agent any

    tools {
        nodejs 'NodeJS'
    }

    environment {
        CLOUDFLARE_API_TOKEN = credentials('cloudflare-token')
        CLOUDFLARE_ACCOUNT_ID = credentials('cloudflare-account-id')
        RENDER_DEPLOY_HOOK = credentials('render-deploy-hook')
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Backend') {
            steps {
                dir('backend') {
                    sh 'npm install'
                }
            }
        }

        stage('Install Frontend') {
            steps {
                dir('Froentend') {
                    sh 'npm install'
                }
            }
        }

        stage('Build Frontend') {
            steps {
                dir('Froentend') {
                    sh 'npm run build'
                }
            }
        }

        stage('Deploy Frontend') {
            steps {
                dir('Froentend') {
                    sh '''
                        export CLOUDFLARE_API_TOKEN=$CLOUDFLARE_API_TOKEN
                        export CLOUDFLARE_ACCOUNT_ID=$CLOUDFLARE_ACCOUNT_ID
                        npx wrangler deploy
                    '''
                }
            }
        }

        stage('Deploy Backend') {
            steps {
                sh '''
                    curl -X POST "$RENDER_DEPLOY_HOOK"
                '''
            }
        }
    }
}