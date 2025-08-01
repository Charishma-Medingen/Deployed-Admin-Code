@echo off
REM Set the S3 bucket name, local directory path, and CloudFront distribution ID
SET S3_BUCKET_NAME=medingen-admin-portal
SET LOCAL_DIR="./build"
SET CLOUDFRONT_DIST_ID=E20ZA6ZIMCMV7K

REM Sync the local directory to the S3 bucket
echo Syncing files from %LOCAL_DIR% to S3 bucket: %S3_BUCKET_NAME%
aws s3 sync %LOCAL_DIR% s3://%S3_BUCKET_NAME%
IF %ERRORLEVEL% NEQ 0 (
    echo Failed to sync files to the S3 bucket.
    pause
    exit /b 1
)

REM Invalidate CloudFront cache
echo Invalidating CloudFront cache for distribution: %CLOUDFRONT_DIST_ID%
aws cloudfront create-invalidation --distribution-id %CLOUDFRONT_DIST_ID% --paths "/admin*"
IF %ERRORLEVEL% NEQ 0 (
    echo Failed to invalidate CloudFront cache.
    pause
    exit /b 1
)

echo Operation completed successfully.
pause
