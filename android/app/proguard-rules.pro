# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.

# Preserve annotations and JavascriptInterface methods for WebView bridge
-keepattributes *Annotation*
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Capacitor core and bridge
-keep class com.getcapacitor.** { *; }
-keep interface com.getcapacitor.** { *; }
-keep class * extends com.getcapacitor.Plugin { *; }
-keep public class * extends com.getcapacitor.Plugin
-keepclassmembers class * extends com.getcapacitor.Plugin {
    *;
}
-keep public class * extends com.getcapacitor.Bridge
-keepclassmembers class com.getcapacitor.Bridge {
    *;
}
-dontwarn com.getcapacitor.**

# Capacitor Plugins
-keep class com.capacitorjs.plugins.pushnotifications.** { *; }
-keep class com.capgo.sociallogin.** { *; }
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**

# Line number table for debugging stack traces
-keepattributes SourceFile,LineNumberTable
