package com.aistudio.sosmulher.ui

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay

@Composable
fun SosScreen() {
    val context = LocalContext.current
    var isPanicActive by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFEF2F2))
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Central de Emergência", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Color(0xFF991B1B))
        Text("Em caso de perigo imediato, acione o pânico ou ligue para a polícia.", fontSize = 14.sp, color = Color.Gray, textAlign = androidx.compose.ui.text.style.TextAlign.Center)

        Spacer(modifier = Modifier.height(32.dp))

        // Panic Button
        Box(
            modifier = Modifier
                .size(200.dp)
                .background(if (isPanicActive) Color.Red else Color(0xFFE11D48), CircleShape)
                .clickable { isPanicActive = !isPanicActive },
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.Default.Warning, contentDescription = "Panic", modifier = Modifier.size(64.dp), tint = Color.White)
                Text(
                    text = if (isPanicActive) "PÂNICO ATIVO" else "BOTÃO DE PÂNICO",
                    color = Color.White,
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp
                )
                if (!isPanicActive) {
                    Text("Toque para ativar", color = Color.White, fontSize = 12.sp)
                }
            }
        }

        if (isPanicActive) {
            Spacer(modifier = Modifier.height(16.dp))
            Text("Sua localização está sendo compartilhada com seus contatos de emergência e gravando áudio...", color = Color.Red, fontSize = 12.sp, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        }

        Spacer(modifier = Modifier.weight(1f))

        // Emergency Calls
        Text("LIGAÇÕES DE EMERGÊNCIA", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color(0xFF991B1B))
        Spacer(modifier = Modifier.height(16.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            EmergencyCallButton(
                title = "Polícia Militar",
                number = "190",
                color = Color(0xFF1E3A8A),
                onClick = {
                    val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:190"))
                    context.startActivity(intent)
                }
            )
            EmergencyCallButton(
                title = "Central da Mulher",
                number = "180",
                color = Color(0xFF701A75),
                onClick = {
                    val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:180"))
                    context.startActivity(intent)
                }
            )
        }
    }
}

@Composable
fun RowScope.EmergencyCallButton(title: String, number: String, color: Color, onClick: () -> Unit) {
    Button(
        onClick = onClick,
        modifier = Modifier
            .weight(1f)
            .padding(horizontal = 4.dp)
            .height(80.dp),
        colors = ButtonDefaults.buttonColors(containerColor = color),
        shape = RoundedCornerShape(16.dp)
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Icons.Default.Call, contentDescription = "Call", tint = Color.White)
            Text(title, color = Color.White, fontSize = 12.sp)
            Text(number, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp)
        }
    }
}
