package com.korail.korailon.ui.screens

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainScreen() {
    var selectedTabIndex by remember { mutableStateOf(0) }

    val tabs = listOf(
        TabItem("운행정보", Icons.Default.Info),
        TabItem("AI도우미", Icons.Default.Build),
        TabItem("안전리포트", Icons.Default.Warning)
    )

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("KorailON") },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primary,
                    titleContentColor = MaterialTheme.colorScheme.onPrimary
                )
            )
        },
        bottomBar = {
            NavigationBar {
                tabs.forEachIndexed { index, tab ->
                    NavigationBarItem(
                        icon = { Icon(tab.icon, contentDescription = tab.title) },
                        label = { Text(tab.title) },
                        selected = selectedTabIndex == index,
                        onClick = { selectedTabIndex = index }
                    )
                }
            }
        }
    ) { innerPadding ->
        Modifier.padding(innerPadding).let {
            when (selectedTabIndex) {
                0 -> TrainScreen(it)
                1 -> ChatScreen(it)
                2 -> SafetyScreen(it)
            }
        }
    }
}

data class TabItem(val title: String, val icon: ImageVector)
