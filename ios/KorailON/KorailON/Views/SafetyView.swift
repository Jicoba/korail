import SwiftUI

struct ChecklistItem: Identifiable {
    let id = UUID()
    var title: String
    var isChecked: Bool
}

struct SafetyView: View {
    @State private var location = ""
    @State private var notes = ""
    
    @State private var checklist = [
        ChecklistItem(title: "안전모 착용 확인", isChecked: false),
        ChecklistItem(title: "안전 장갑 착용 확인", isChecked: false),
        ChecklistItem(title: "작업 구역 표시 확인", isChecked: false),
        ChecklistItem(title: "비상 연락처 확인", isChecked: false)
    ]
    
    var body: some View {
        NavigationView {
            Form {
                Section(header: Text("기본 정보")) {
                    TextField("위치를 입력하세요", text: $location)
                }
                
                Section(header: Text("안전 체크리스트")) {
                    ForEach($checklist) { $item in
                        Toggle(item.title, isOn: $item.isChecked)
                    }
                }
                
                Section(header: Text("특이사항")) {
                    TextEditor(text: $notes)
                        .frame(height: 100)
                }
                
                Section {
                    Button(action: {
                        // Save Report Action
                    }) {
                        Text("리포트 저장")
                            .frame(maxWidth: .infinity, alignment: .center)
                            .foregroundColor(.white)
                    }
                    .listRowBackground(Color.orange)
                }
            }
            .navigationTitle("안전리포트")
        }
    }
}
