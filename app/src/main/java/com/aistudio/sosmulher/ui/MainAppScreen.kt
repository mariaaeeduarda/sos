package com.aistudio.sosmulher.ui

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.aistudio.sosmulher.model.DisguiseMode
import com.aistudio.sosmulher.ui.disguise.DisguiseScreen

enum class MainTab(val title: String, val icon: androidx.compose.ui.graphics.vector.ImageVector) {
    HOME("Início", Icons.Default.Home),
    CIRCLES("Círculos", Icons.Default.People),
    SAFEMAP("Mapa", Icons.Default.LocationOn),
    SOS("SOS", Icons.Default.Warning),
    SETTINGS("Ajustes", Icons.Default.Settings)
}

@Composable
fun MainAppScreen() {
    var disguiseMode by remember { mutableStateOf(DisguiseMode.NONE) }

    if (disguiseMode != DisguiseMode.NONE) {
        DisguiseScreen(
            mode = disguiseMode,
            onExitDisguise = { disguiseMode = DisguiseMode.NONE }
        )
        return
    }

    val navController = rememberNavController()

    Scaffold(
        bottomBar = { BottomNavigationBar(navController) }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = MainTab.HOME.name,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(MainTab.HOME.name) { HomeScreen { disguiseMode = it } }
            composable(MainTab.CIRCLES.name) { CirclesScreen() }
            composable(MainTab.SAFEMAP.name) { SafeMapScreen() }
            composable(MainTab.SOS.name) { SosScreen() }
            composable(MainTab.SETTINGS.name) { SettingsScreen() }
        }
    }
}

@Composable
fun BottomNavigationBar(navController: NavHostController) {
    val items = MainTab.values()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    NavigationBar {
        items.forEach { tab ->
            NavigationBarItem(
                icon = { Icon(tab.icon, contentDescription = tab.title) },
                label = { Text(tab.title) },
                selected = currentRoute == tab.name,
                onClick = {
                    navController.navigate(tab.name) {
                        popUpTo(navController.graph.startDestinationId) { saveState = true }
                        launchSingleTop = true
                        restoreState = true
                    }
                }
            )
        }
    }
}
