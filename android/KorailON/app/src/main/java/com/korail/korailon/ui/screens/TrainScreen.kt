package com.korail.korailon.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TrainScreen(modifier: Modifier = Modifier) {
    var searchQuery by remember { mutableStateOf("") }

    Column(modifier = modifier.fillMaxSize().padding(16.dp)) {
        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            modifier = Modifier.fillMaxWidth(),
            label = { Text("역 이름을 검색하세요...") },
            singleLine = true
        )

        Spacer(modifier = Modifier.height(16.dp))

        Text("⭐ 즐겨찾기 역", style = MaterialTheme.typography.titleMedium)
        Row(modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)) {
            AssistChip(onClick = { }, label = { Text("서울역") }, modifier = Modifier.padding(end = 8.dp))
            AssistChip(onClick = { }, label = { Text("수원역") }, modifier = Modifier.padding(end = 8.dp))
            AssistChip(onClick = { }, label = { Text("대전역") })
        }

        Spacer(modifier = Modifier.height(16.dp))
        Text("🚆 실시간 열차 정보", style = MaterialTheme.typography.titleMedium)
        
        LazyColumn(modifier = Modifier.fillMaxWidth().weight(1f)) {
            items(5) { index ->
                Card(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text("KTX-${100 + index} 서울 -> 부산", style = MaterialTheme.typography.bodyLarge)
                        Text("출발: 12:${30 + index}", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.primary)
                    }
                }
            }
        }
    }
}
