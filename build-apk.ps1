# Build APK Script for Planet X Game
# Run this script to build your Android APK

Write-Host "🚀 Building Planet X Android APK..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Build web app
Write-Host "📦 Step 1/3: Building web app..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Web app built successfully!" -ForegroundColor Green
Write-Host ""

# Step 2: Sync to Android
Write-Host "🔄 Step 2/3: Syncing to Android..." -ForegroundColor Yellow
npx cap sync android
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Sync failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Synced successfully!" -ForegroundColor Green
Write-Host ""

# Step 3: Build APK
Write-Host "🔨 Step 3/3: Building APK..." -ForegroundColor Yellow
Write-Host "This requires Android Studio and Gradle to be installed." -ForegroundColor Gray
Write-Host ""

Set-Location android

# Try to build debug APK
Write-Host "Building debug APK..." -ForegroundColor Gray
.\gradlew.bat assembleDebug

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ APK built successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📱 Your APK is located at:" -ForegroundColor Cyan
    Write-Host "   app\build\outputs\apk\debug\app-debug.apk" -ForegroundColor White
    Write-Host ""
    Write-Host "📲 To install on your phone:" -ForegroundColor Cyan
    Write-Host "   1. Copy the APK to your phone" -ForegroundColor White
    Write-Host "   2. Open it and install" -ForegroundColor White
    Write-Host "   3. Or connect phone via USB and run: npx cap run android" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "❌ APK build failed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "You may need to:" -ForegroundColor Yellow
    Write-Host "   1. Install Android Studio from https://developer.android.com/studio" -ForegroundColor White
    Write-Host "   2. Open Android Studio and let it configure SDK" -ForegroundColor White
    Write-Host "   3. Run: npx cap open android" -ForegroundColor White
    Write-Host "   4. In Android Studio: Build -> Build Bundle(s) / APK(s) -> Build APK(s)" -ForegroundColor White
}

Set-Location ..
