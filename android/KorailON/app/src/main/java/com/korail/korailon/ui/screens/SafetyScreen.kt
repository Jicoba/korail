package com.korail.korailon.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun SafetyScreen(modifier: Modifier = Modifier) {
    var location by remember { mutableStateOf("") }
    var notes by remember { mutableStateOf("") }
    
    val checklist = remember { mutableStateListOf(
        ChecklistItem("안전모 착용 확인", false),
        ChecklistItem("안전 장갑 착용 확인", false),
        ChecklistItem("작업 구역 표시 확인", false),
        ChecklistItem("비상 연락처 확인", false)
    ) }

    LazyColumn(modifier = modifier.fillMaxSize().padding(16.dp)) {
        item {
            Text("⚠️ 새 안전리포트 작성", style = MaterialTheme.typography.titleLarge)
            Spacer(modifier = Modifier.height(16.dp))
            
            OutlinedTextField(
                value = location,
                onValueChange = { location = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("위치") }
            )
            
            Spacer(modifier = Modifier.height(16.dp))
            Text("📋 안전 체크리스트", style = MaterialTheme.typography.titleMedium)
        }
        
        items(checklist.size) { index ->
            Row(
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                verticalAlignment = androidx.compose.ui.Alignment.CenterVertically
            ) {
                Checkbox(
                    checked = checklist[index].isChecked,
                    onCheckedChange = { isChecked ->
                        checklist[index] = checklist[index].copy(isChecked = isChecked)
                    }
                )
                Text(checklist[index].title)
            }
        }
        
        item {
            Spacer(modifier = Modifier.height(16.dp))
            OutlinedTextField(
                value = notes,
                onValueChange = { notes = it },
                modifier = Modifier.fillMaxWidth().height(100.dp),
                label = { Text("특이사항") }
            )
            
            Spacer(modifier = Modifier.height(16.dp))
            Button(
                onClick = { /* Save Report */ },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("리포트 저장")
            }
        }
    }
}

data class ChecklistItem(val title: String, val isChecked: Boolean)
