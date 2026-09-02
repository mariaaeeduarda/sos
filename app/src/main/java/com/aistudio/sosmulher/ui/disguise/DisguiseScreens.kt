package com.aistudio.sosmulher.ui.disguise

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Cloud
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aistudio.sosmulher.model.DisguiseMode

@Composable
fun DisguiseScreen(
    mode: DisguiseMode,
    onExitDisguise: () -> Unit
) {
    when (mode) {
        DisguiseMode.CALCULATOR -> CalculatorScreen(onExitDisguise)
        DisguiseMode.RECIPES -> RecipesScreen(onExitDisguise)
        DisguiseMode.WEATHER -> WeatherScreen(onExitDisguise)
        DisguiseMode.NOTES -> NotesScreen(onExitDisguise)
        else -> {}
    }
}

@Composable
fun CalculatorScreen(onExitDisguise: () -> Unit) {
    var display by remember { mutableStateOf("0") }
    var inputSequence by remember { mutableStateOf("") }

    fun handleInput(value: String) {
        if (value == "=") {
            if (inputSequence == "190") {
                onExitDisguise()
            } else {
                display = "Error"
                inputSequence = ""
            }
        } else if (value == "C") {
            display = "0"
            inputSequence = ""
        } else {
            if (display == "0" || display == "Error") {
                display = value
            } else {
                display += value
            }
            inputSequence += value
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF0F172A))
            .padding(16.dp)
    ) {
        Spacer(modifier = Modifier.weight(1f))
        
        Text(
            text = display,
            color = Color.White,
            fontSize = 48.sp,
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 32.dp),
            textAlign = androidx.compose.ui.text.style.TextAlign.End
        )

        val buttons = listOf(
            listOf("C", "±", "%", "÷"),
            listOf("7", "8", "9", "×"),
            listOf("4", "5", "6", "-"),
            listOf("1", "2", "3", "+"),
            listOf("0", ".", "=")
        )

        buttons.forEach { row ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                row.forEach { btn ->
                    val isAction = btn in listOf("÷", "×", "-", "+", "=")
                    val bgColor = if (isAction) Color(0xFFD97706) else Color(0xFF1E293B)
                    Button(
                        onClick = { handleInput(btn) },
                        modifier = Modifier
                            .weight(if (btn == "0") 2f else 1f)
                            .height(64.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = bgColor),
                        shape = RoundedCornerShape(16.dp)
                    ) {
                        Text(text = btn, fontSize = 24.sp, color = Color.White)
                    }
                }
            }
        }
    }
}

@Composable
fun RecipesScreen(onExitDisguise: () -> Unit) {
    var selectedRecipe by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFEF3C7))
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Caderno de Receitas", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Color(0xFF78350F))
            IconButton(onClick = onExitDisguise, modifier = Modifier.alpha(0.2f)) {
                Icon(Icons.Default.Lock, contentDescription = "Exit", tint = Color.Gray)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        if (selectedRecipe == null) {
            RecipeCard("Bolo de Cenoura", "Com cobertura cremosa") { selectedRecipe = "bolo" }
            Spacer(modifier = Modifier.height(12.dp))
            RecipeCard("Pão de Queijo", "Receita caseira") { selectedRecipe = "pao" }
        } else {
            Button(onClick = { selectedRecipe = null }) {
                Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                Spacer(modifier = Modifier.width(8.dp))
                Text("Voltar")
            }
            Spacer(modifier = Modifier.height(16.dp))
            Text(if (selectedRecipe == "bolo") "Receita de Bolo..." else "Receita de Pão...")
        }
    }
}

@Composable
fun RecipeCard(title: String, subtitle: String, onClick: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() },
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(title, fontWeight = FontWeight.Bold, fontSize = 18.sp, color = Color(0xFF78350F))
            Text(subtitle, fontSize = 14.sp, color = Color.Gray)
        }
    }
}

@Composable
fun WeatherScreen(onExitDisguise: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFE0F2FE))
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.End
        ) {
            IconButton(onClick = onExitDisguise, modifier = Modifier.alpha(0.2f)) {
                Icon(Icons.Default.Lock, contentDescription = "Exit", tint = Color.Gray)
            }
        }
        Icon(Icons.Default.Cloud, contentDescription = "Weather", modifier = Modifier.size(120.dp), tint = Color.White)
        Text("24°C", fontSize = 48.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0369A1))
        Text("Ensolarado com nuvens", fontSize = 18.sp, color = Color(0xFF0284C7))
    }
}

@Composable
fun NotesScreen(onExitDisguise: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF5F5F5))
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Bloco de Notas", fontSize = 20.sp, fontWeight = FontWeight.Bold)
            IconButton(onClick = onExitDisguise, modifier = Modifier.alpha(0.2f)) {
                Icon(Icons.Default.Lock, contentDescription = "Exit", tint = Color.Gray)
            }
        }
        Spacer(modifier = Modifier.height(16.dp))
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = Color.White)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Lista de Compras", fontWeight = FontWeight.Bold)
                Text("- Leite\n- Ovos\n- Pão", color = Color.Gray)
            }
        }
    }
}
