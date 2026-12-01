/* Cấu hình đồng bộ đám mây (tùy chọn).
   Để trống = chế độ khách (tiến độ lưu trong trình duyệt).
   Muốn mỗi người có tài khoản riêng: tạo project Supabase, chạy supabase-schema.sql,
   rồi dán Project URL và anon/public key vào đây. TUYỆT ĐỐI không dán service_role key. */
window.NP_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: ""
};
