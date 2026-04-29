import SwiftUI

struct ContentView: View {
    @State private var selection = 0
    
    var body: some View {
        TabView(selection: $selection) {
            TrainView()
                .tabItem {
                    Label("운행정보", systemImage: "tram.fill")
                }
                .tag(0)
            
            ChatView()
                .tabItem {
                    Label("AI도우미", systemImage: "sparkles.rectangle")
                }
                .tag(1)
            
            SafetyView()
                .tabItem {
                    Label("안전리포트", systemImage: "exclamationmark.triangle.fill")
                }
                .tag(2)
        }
        .accentColor(.blue)
    }
}

struct ContentView_Previews: PreviewProvider {
    static var previews: some View {
        ContentView()
    }
}
