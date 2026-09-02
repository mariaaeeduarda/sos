package com.aistudio.sosmulher.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material.icons.filled.LocalPolice
import androidx.compose.material.icons.filled.Map
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun SafeMapScreen() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text("Mapa Seguro", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1E293B))
            Text("Rede de apoio e atendimento à mulher", fontSize = 14.sp, color = Color.Gray, modifier = Modifier.padding(bottom = 16.dp))
        }

        // Fake Map Box
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .padding(horizontal = 16.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFFE2E8F0)),
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.Default.Map, contentDescription = "Map Placeholder", modifier = Modifier.size(64.dp), tint = Color.Gray)
                Text("Mapa interativo de locais de apoio", color = Color.Gray)
            }
        }
        
        Spacer(modifier = Modifier.height(16.dp))

        // List of nearby centers (Dummy Data)
        LazyColumn(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                SupportCenterCard(
                    title = "Delegacia Especializada de Atendimento à Mulher (DEAM)",
                    type = "Polícia",
                    address = "Rua da Segurança, 123",
                    icon = Icons.Default.LocalPolice,
                    color = Color(0xFF1E3A8A)
                )
            }
            item {
                SupportCenterCard(
                    title = "Centro de Referência de Atendimento à Mulher (CRAM)",
                    type = "Apoio Psicológico/Social",
                    address = "Av. da Acolhida, 456",
                    icon = Icons.Default.LocalHospital,
                    color = Color(0xFF701A75)
                )
            }
        }
        
        Spacer(modifier = Modifier.height(16.dp))
    }
}

@Composable
fun SupportCenterCard(
    title: String,
    type: String,
    address: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    color: Color
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .background(color.copy(alpha = 0.1f), RoundedCornerShape(12.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, contentDescription = type, tint = color)
            }
            Spacer(modifier = Modifier.width(16.dp))
            Column {
                Text(type, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = color)
                Text(title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                Text(address, color = Color.Gray, fontSize = 12.sp)
            }
        }
    }
}
