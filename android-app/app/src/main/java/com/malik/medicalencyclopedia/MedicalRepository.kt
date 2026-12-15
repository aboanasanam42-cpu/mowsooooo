package com.malik.medicalencyclopedia

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
data class MedicalEntry(
    val id: String,
    val title: String,
    val englishTitle: String,
    val specialty: String,
    val subSpecialty: String,
    val keywords: List<String>,
    val summary: String,
    val fullExcerpt: String,
    val clinicalNotes: String
)

object MedicalRepository {
    private val jsonParser = Json { ignoreUnknownKeys = true }
    private var cachedEntries: List<MedicalEntry>? = null

    val specialties = listOf(
        "الكل",
        "الأمراض",
        "الأعراض",
        "التشخيص",
        "الأدوية",
        "التشريح",
        "طب الفم والأسنان",
        "العلوم الطبية العامة"
    )

    fun loadEntries(context: Context): List<MedicalEntry> {
        cachedEntries?.let { return it }
        val jsonText = context.assets.open("medical_database.json")
            .bufferedReader(Charsets.UTF_8)
            .use { it.readText() }
        val entries = jsonParser.decodeFromString<List<MedicalEntry>>(jsonText)
        cachedEntries = entries
        return entries
    }

    fun normalizeArabic(input: String): String {
        return input.lowercase()
            .replace(Regex("[\\u064B-\\u065F\\u0670]"), "")
            .replace(Regex("[أإآ]"), "ا")
            .replace('ى', 'ي')
            .replace('ة', 'ه')
            .replace(Regex("\\s+"), " ")
            .trim()
    }

    fun search(
        entries: List<MedicalEntry>,
        query: String,
        specialty: String
    ): List<MedicalEntry> {
        val normQuery = normalizeArabic(query)
        val tokens = if (normQuery.isEmpty()) emptyList() else normQuery.split(" ")

        return entries
            .filter { specialty == "الكل" || it.specialty == specialty }
            .mapNotNull { entry ->
                if (tokens.isEmpty()) return@mapNotNull entry to 0

                val normTitle = normalizeArabic(entry.title)
                val normEnglish = entry.englishTitle.lowercase()
                val normSpec = normalizeArabic("${entry.specialty} ${entry.subSpecialty}")
                val normKeywords = entry.keywords.map(::normalizeArabic)
                val normBody = normalizeArabic("${entry.summary} ${entry.fullExcerpt} ${entry.clinicalNotes}")

                val matchesAll = tokens.all { tok ->
                    normTitle.contains(tok) ||
                        normEnglish.contains(tok) ||
                        normSpec.contains(tok) ||
                        normKeywords.any { it.contains(tok) } ||
                        normBody.contains(tok)
                }
                if (!matchesAll) return@mapNotNull null

                var score = 0
                if (normTitle.contains(normQuery)) score += 120
                tokens.forEach { tok ->
                    if (normTitle.contains(tok)) score += 40
                    if (normKeywords.any { it.contains(tok) }) score += 30
                    if (normEnglish.contains(tok)) score += 25
                    if (normSpec.contains(tok)) score += 15
                    if (normBody.contains(tok)) score += 5
                }
                entry to score
            }
            .sortedByDescending { it.second }
            .map { it.first }
    }
}
