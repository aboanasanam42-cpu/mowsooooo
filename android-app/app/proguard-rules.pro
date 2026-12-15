-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt

-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keepclasseswithmembers class kotlinx.serialization.json.** {
    kotlinx.serialization.KSerializer serializer(...);
}

-keep,includedescriptorclasses class com.malik.medicalencyclopedia.**$$serializer { *; }
-keepclassmembers class com.malik.medicalencyclopedia.** {
    *** Companion;
}
-keepclasseswithmembers class com.malik.medicalencyclopedia.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keepclassmembers class com.malik.medicalencyclopedia.MedicalEntry { *; }
-dontwarn kotlinx.serialization.**
