# Japanese Learning App

Ứng dụng học tiếng Nhật với AI Agent hỗ trợ, sử dụng database từ Hanabira.org

## Tính năng

1. **Phân tích văn bản Nhật** - Hiển thị furigana và nghĩa
2. **Học từ vựng qua YouTube** - Phụ đề tương tác
3. **Flashcard SRS** - Lặp lại ngắt quãng thông minh
4. **Thống kê tiến độ** - Theo dõi quá trình học
5. **Giao diện thân thiện** - Quản lý người dùng
6. **AI Agent** - Hỗ trợ học tập cá nhân hóa

## Tech Stack

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Next.js API Routes, tRPC
- **Database:** MongoDB (sử dụng DB từ Hanabira)
- **AI:** OpenAI API
- **Authentication:** NextAuth.js
- **Parser:** Kuroshiro, Mecab

## Cấu trúc dự án

```
japanese-learning-app/
├── src/
│   ├── app/              # Next.js App Router
│   ├── components/       # React components
│   ├── lib/             # Utilities & configs
│   ├── server/          # Backend logic
│   └── types/           # TypeScript types
├── public/              # Static files
└── prisma/              # Database schema (optional)
```

## Khởi động

```bash
npm install
npm run dev
```

Truy cập: http://localhost:3000
