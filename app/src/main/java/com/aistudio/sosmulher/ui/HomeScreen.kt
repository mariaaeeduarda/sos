package com.aistudio.sosmulher.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aistudio.sosmulher.model.DisguiseMode

@Composable
fun HomeScreen(onActivateDisguise: (DisguiseMode) -> Unit) {
    var showCheckIn by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp)
    ) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = Icons.Default.Shield,
                    contentDescription = "Shield Logo",
                    tint = Color(0xFF701A75),
                    modifier = Modifier.size(32.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Sos Mulher",
                    fontWeight = FontWeight.Bold,
                    fontSize = 20.sp,
                    color = Color(0xFF701A75)
                )
            }
            IconButton(onClick = { /* Notifications */ }) {
                Icon(Icons.Default.Notifications, contentDescription = "Alerts", tint = Color.Gray)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Quick Panic Button
        Button(
            onClick = { /* Trigger Panic */ },
            modifier = Modifier
                .fillMaxWidth()
                .height(60.dp)
                .testTag("panic_button"),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE11D48)),
            shape = RoundedCornerShape(16.dp)
        ) {
            Icon(Icons.Default.Warning, contentDescription = "Panic", tint = Color.White)
            Spacer(modifier = Modifier.width(8.dp))
            Text("PÂNICO RÁPIDO", color = Color.White, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Disguise Modes
        Text("Modo Discreto", fontWeight = FontWeight.Bold, fontSize = 16.sp, modifier = Modifier.padding(bottom = 8.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            DisguiseIcon(Icons.Default.Calculate, "Calculadora", onClick = { onActivateDisguise(DisguiseMode.CALCULATOR) })
            DisguiseIcon(Icons.Default.Book, "Receitas", onClick = { onActivateDisguise(DisguiseMode.RECIPES) })
            DisguiseIcon(Icons.Default.Cloud, "Clima", onClick = { onActivateDisguise(DisguiseMode.WEATHER) })
            DisguiseIcon(Icons.Default.Note, "Notas", onClick = { onActivateDisguise(DisguiseMode.NOTES) })
        }

        Spacer(modifier = Modifier.height(24.dp))

        // Check-in Feature
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { showCheckIn = true },
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White)
        ) {
            Row(
                modifier = Modifier.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Default.LocationOn, contentDescription = "Check-in", tint = Color(0xFF701A75))
                Spacer(modifier = Modifier.width(16.dp))
                Column {
                    Text("Check-in de Segurança", fontWeight = FontWeight.Bold)
                    Text("Compartilhe sua rota com contatos.", fontSize = 12.sp, color = Color.Gray)
                }
            }
        }

        Spacer(modifier = Modifier.weight(1f))

        // Placeholder for Map
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(200.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFFE2E8F0)),
            contentAlignment = Alignment.Center
        ) {
            Text("Mapa de Pontos Seguros\n(Delegacias, CRAM, etc.)", textAlign = androidx.compose.ui.text.style.TextAlign.Center, color = Color.Gray)
        }
    }
}

@Composable
fun DisguiseIcon(icon: androidx.compose.ui.graphics.vector.ImageVector, label: String, onClick: () -> Unit) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.clickable { onClick() }.padding(8.dp)
    ) {
        Box(
            modifier = Modifier
                .size(56.dp)
                .background(Color.White, CircleShape)
                .padding(16.dp),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, contentDescription = label, tint = Color.Gray)
        }
        Spacer(modifier = Modifier.height(4.dp))
        Text(label, fontSize = 12.sp, color = Color.Gray)
    }
}
