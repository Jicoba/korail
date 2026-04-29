import SwiftUI

struct TrainView: View {
    @State private var searchText = ""
    
    var body: some View {
        NavigationView {
            VStack(alignment: .leading) {
                // Search Bar
                HStack {
                    Image(systemName: "magnifyingglass")
                        .foregroundColor(.gray)
                    TextField("역 이름을 검색하세요...", text: $searchText)
                }
                .padding()
                .background(Color(.systemGray6))
                .cornerRadius(10)
                .padding(.horizontal)
                
                // Favorites
                Text("⭐ 즐겨찾기 역")
                    .font(.headline)
                    .padding(.horizontal)
                    .padding(.top)
                
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack {
                        FavoriteChip(name: "서울역")
                        FavoriteChip(name: "수원역")
                        FavoriteChip(name: "대전역")
                    }
                    .padding(.horizontal)
                }
                
                // Train List
                Text("🚆 실시간 열차 정보")
                    .font(.headline)
                    .padding(.horizontal)
                    .padding(.top)
                
                List {
                    ForEach(0..<5) { index in
                        HStack {
                            VStack(alignment: .leading) {
                                Text("KTX-\(100 + index) 서울 -> 부산")
                                    .font(.subheadline)
                                    .fontWeight(.bold)
                                Text("출발: 12:\(30 + index)")
                                    .font(.caption)
                                    .foregroundColor(.blue)
                            }
                            Spacer()
                            Text("정상 운행")
                                .font(.caption)
                                .foregroundColor(.green)
                        }
                    }
                }
                .listStyle(PlainListStyle())
            }
            .navigationTitle("운행정보")
        }
    }
}

struct FavoriteChip: View {
    var name: String
    
    var body: some View {
        Text(name)
            .font(.subheadline)
            .padding(.horizontal, 16)
            .padding(.vertical, 8)
            .background(Color(.systemBlue).opacity(0.1))
            .foregroundColor(.blue)
            .cornerRadius(20)
    }
}
