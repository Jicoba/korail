import SwiftUI

struct ChatMessage: Identifiable {
    let id = UUID()
    let text: String
    let isUser: Bool
}

struct ChatView: View {
    @State private var messageText = ""
    @State private var messages = [
        ChatMessage(text: "안녕하세요! 코레일 AI 도우미입니다. 무엇을 도와드릴까요?", isUser: false)
    ]
    
    var body: some View {
        NavigationView {
            VStack {
                ScrollView {
                    VStack(alignment: .leading, spacing: 12) {
                        ForEach(messages) { msg in
                            ChatBubble(message: msg)
                        }
                    }
                    .padding()
                }
                
                HStack {
                    TextField("메시지를 입력하세요...", text: $messageText)
                        .padding(10)
                        .background(Color(.systemGray6))
                        .cornerRadius(20)
                    
                    Button(action: sendMessage) {
                        Image(systemName: "paperplane.fill")
                            .foregroundColor(.white)
                            .padding(10)
                            .background(messageText.isEmpty ? Color.gray : Color.blue)
                            .clipShape(Circle())
                    }
                    .disabled(messageText.isEmpty)
                }
                .padding()
            }
            .navigationTitle("AI도우미")
        }
    }
    
    func sendMessage() {
        if !messageText.isEmpty {
            messages.append(ChatMessage(text: messageText, isUser: true))
            messageText = ""
            
            // Mock AI Response
            DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
                messages.append(ChatMessage(text: "코레일톡 앱 또는 광역정보 홈페이지에서 확인 가능합니다.", isUser: false))
            }
        }
    }
}

struct ChatBubble: View {
    var message: ChatMessage
    
    var body: some View {
        HStack {
            if message.isUser { Spacer() }
            
            Text(message.text)
                .padding(12)
                .background(message.isUser ? Color.blue : Color(.systemGray5))
                .foregroundColor(message.isUser ? .white : .primary)
                .cornerRadius(16)
            
            if !message.isUser { Spacer() }
        }
    }
}
