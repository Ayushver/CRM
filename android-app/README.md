# Sales CRM Android Companion

Native Android application built with Kotlin and Jetpack Compose.

## Build

The GitHub Actions workflow at `.github/workflows/android-build.yml` builds a debug APK on pushes to `main` that change this directory, and on manual workflow dispatch.

The APK is published as the `sales-crm-debug-apk` workflow artifact.

## Current status

The initial app shell is in place. It is not connected to the CRM backend yet. Authentication, live lead data, call handling, follow-ups, and device permissions will be implemented in later steps.
