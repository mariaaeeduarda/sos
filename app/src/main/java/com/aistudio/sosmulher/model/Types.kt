package com.aistudio.sosmulher.model

enum class ServiceCategory {
    DEAM, CRAM, CREAS, POLICIA, HOSPITAL, DEFENSORIA
}

data class EmergencyContact(
    val id: String,
    val name: String,
    val phone: String,
    val relationship: String,
    val isPrimary: Boolean = false,
    val avatarUrl: String? = null,
    val location: String? = null,
    val batteryLevel: Int? = null,
    val lastSeen: String? = null,
    val statusColor: String = "emerald",
    val lat: Double? = null,
    val lng: Double? = null
)

enum class DisguiseMode {
    NONE, CALCULATOR, RECIPES, WEATHER, NOTES
}

enum class AppIconType {
    SHIELD, HEART, CALCULATOR, UTENSILS, SUN, FILE, FLOWER, SPARKLES, BOOK, LOCK, SMILE
}

data class AppCustomization(
    val name: String = "Sos Mulher",
    val subtitle: String = "Rede de Proteção & Apoio de Emergência",
    val icon: AppIconType = AppIconType.SHIELD
)
