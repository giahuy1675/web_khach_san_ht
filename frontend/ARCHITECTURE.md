# Kiến trúc frontend

## Bối cảnh và lựa chọn

- Dự án: website giới thiệu River Hotel Hà Tiên, quy mô nhỏ.
- Stack: Next.js 16 App Router, TypeScript strict, Tailwind CSS 4.
- Deploy: hỗ trợ static export lên GitHub Pages và triển khai server bằng Docker Compose; backend ASP.NET Core API được cấu hình qua biến môi trường; auth email/mật khẩu thuộc feature `auth`.
- Nội dung phòng hiện đặt trong feature; không tạo dữ liệu phòng giả khi chưa được xác nhận.
- Tổ chức theo feature để phần giao diện, hook, service và kiểu dữ liệu nằm cùng domain.

## Cấu trúc

```text
.env.example                     # Cấu hình API origin cho local development
.github/
└── copilot-instructions.md      # Nhắc Copilot đọc tài liệu này trước khi sửa code
eslint.config.mjs
eslint-rules/
└── no-cross-feature-import.mjs  # Chặn import trực tiếp giữa các feature
next.config.ts                   # Static export/GitHub Pages
package.json
postcss.config.mjs               # Tailwind CSS 4
public/images/mega-menu/         # Ảnh local cho các thẻ trong mega menu
src/
├── app/
│   ├── (auth)/
│   │   ├── dang-ky/page.tsx     # Trang đăng ký
│   │   ├── dang-nhap/page.tsx   # Trang đăng nhập
│   │   └── layout.tsx           # Layout tài khoản
│   ├── (checkout)/
│   │   └── dat-phong/page.tsx   # Bước chọn giá khi đặt phòng
│   ├── (site)/
│   │   ├── phong/               # Danh sách và chi tiết phòng
│   │   ├── layout.tsx           # Header/footer website
│   │   └── page.tsx             # Ghép các feature trang chủ
│   ├── admin/
│   │   ├── layout.tsx           # Khung quản trị dùng chung giữa các phân hệ
│   │   ├── gia-theo-mua/page.tsx # Quản lý lịch giá phòng theo năm và mùa
│   │   ├── phong/page.tsx       # Quản lý phòng vật lý
│   │   ├── hang-phong/page.tsx  # Quản lý hạng phòng
│   │   ├── hinh-anh/page.tsx    # Quản lý ảnh Cloudinary
│   │   ├── tien-nghi/page.tsx   # Quản lý tiện nghi
│   │   ├── dat-phong/page.tsx   # Quản lý đặt phòng
│   │   ├── nhan-vien/page.tsx   # Quản lý tài khoản lễ tân
│   │   └── page.tsx             # Trang quản trị
│   ├── globals.css              # Tailwind và reset toàn cục
│   └── layout.tsx               # Metadata và layout gốc
├── config/
│   ├── auth.ts                  # Nội dung giao diện đăng nhập/đăng ký
│   ├── bookingSearch.ts        # Nhãn và giá trị mặc định của thanh tìm kiếm
│   ├── home.ts                  # Nội dung trang chủ
│   └── site.ts                  # Thương hiệu, SEO, menu, liên hệ
├── features/
│   ├── admin/
│   │   ├── components/
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── AdminShell.tsx
│   │   │   ├── RoomsManagement.tsx
│   │   │   ├── RoomsTable.tsx
│   │   │   ├── RoomEditorDrawer.tsx
│   │   │   ├── RoomDetailsDrawer.tsx
│   │   │   ├── RoomTypeDetailsDrawer.tsx
│   │   │   ├── RoomTypesManagement.tsx
│   │   │   ├── RoomTypesTable.tsx
│   │   │   ├── RoomTypeEditorDrawer.tsx
│   │   │   ├── RoomTypeGeneralFields.tsx
│   │   │   ├── RoomTypeAmenitiesTab.tsx
│   │   │   ├── RoomTypeSeasonalPricingTab.tsx
│   │   │   ├── AmenitiesManagement.tsx
│   │   │   ├── AmenityEditorDrawer.tsx
│   │   │   ├── BookingsManagement.tsx
│   │   │   ├── BookingsTable.tsx
│   │   │   ├── BookingDetails.tsx
│   │   │   ├── BookingRoomAssignmentModal.tsx
│   │   │   ├── StaffManagement.tsx
│   │   │   ├── SeasonalPricingManagement.tsx
│   │   │   ├── AnnualRateSeasonTab.tsx
│   │   ├── data/seasonNameSuggestions.ts # Tên mùa và khoảng ngày gợi ý theo năm
│   │   ├── CloudinaryImagesManagement.tsx
│   │   │   ├── AnnualRatePlanEditor.tsx
│   │   │   └── AnnualRatePlanOverview.tsx
│   │   ├── dateRanges.ts            # Sắp xếp khoảng ngày theo ngày ISO
│   │   ├── hooks/
│   │   │   ├── useRoomsManagement.ts
│   │   │   ├── useRoomTypesManagement.ts
│   │   │   ├── useAmenitiesManagement.ts
│   │   │   ├── useBookingsManagement.ts
│   │   │   ├── useBookingCreation.ts
│   │   │   ├── useSeasonalPricingManagement.ts
│   │   │   ├── useRoomTypeSeasonalPricing.ts
│   │   │   └── useStaffManagement.ts
│   │   ├── services/roomsService.ts
│   │   ├── services/roomTypesService.ts
│   │   ├── services/amenitiesService.ts
│   │   ├── services/bookingsService.ts
│   │   ├── services/roomRatePlansService.ts
│   │   ├── services/staffService.ts
│   │   ├── roomStatuses.ts
│   │   ├── bookingStatuses.ts
│   │   ├── types.ts
│   │   └── index.ts
│   ├── auth/
│   │   ├── components/
│   │   ├── services/authService.ts
│   │   ├── types.ts
│   │   └── index.ts
│   ├── booking-search/
│   │   ├── components/
│   │   │   ├── BookingCalendar.tsx
│   │   │   ├── BookingPopover.tsx
│   │   │   ├── BookingPopover.module.css
│   │   │   ├── BookingSearchBar.tsx
│   │   │   ├── BookingSearchBar.module.css
│   │   │   ├── BookingSearchFields.tsx
│   │   │   ├── DiscountSelector.tsx
│   │   │   └── GuestSelector.tsx
│   │   ├── hooks/useAnimatedBookingPin.ts
│   │   ├── types.ts
│   │   └── index.ts
│   ├── home/
│   │   ├── components/HomeIntro.tsx
│   │   └── index.ts
│   └── rooms/
│       ├── components/RoomList.tsx
│       ├── components/RoomSearchResults.tsx
│       ├── components/RoomSearchResultCard.tsx
│       ├── components/BookingRateSelection.tsx
│       ├── components/BookingActions.tsx
│       ├── components/BookingProgress.tsx
│       ├── components/BookingPaymentMethods.tsx
│       ├── components/BookingSummary.tsx
│       ├── components/BookingGuestDetailsForm.tsx
│       ├── data/rooms.ts
│       ├── hooks/useRooms.ts
│       ├── hooks/useRoomSearch.ts
│       ├── services/roomsService.ts
│       ├── types.ts
│       └── index.ts
├── shared/
│   ├── components/
│   │   ├── NotificationProvider.tsx
│   │   ├── icons/HotelIcon.tsx
│   │   └── layout/
│   │       ├── SiteFooter.tsx
│   │       ├── SiteHeader.tsx
│   │       ├── SiteHeader.module.css
│   │       ├── MainMenu.tsx
│   │       ├── MegaMenu.tsx
│   │       ├── MegaMenu.module.css
│   │       └── SiteLayout.tsx
│   ├── hooks/useAppNotification.ts
│   ├── hooks/useSearchParamsSnapshot.ts
│   ├── lib/
│   │   ├── apiClient.ts
│   │   └── authSession.ts
│   ├── services/currentUserService.ts
│   ├── types/api.ts
│   └── types/hotelIcons.ts
└── styles/tokens.css            # Design tokens

ARCHITECTURE.md                  # Quy tắc kiến trúc và checklist feature
tsconfig.json
```

## Quy tắc

- `app/` chỉ khai báo route, metadata và ghép public API của feature.
- Mỗi feature tự quản lý `components/`, `hooks/`, `services/`, `types.ts`, `index.ts`; thêm `data/` khi có nội dung tĩnh riêng.
- Không import trực tiếp giữa hai feature. Phần dùng chung thực sự (từ hai feature trở lên) mới đưa vào `shared/`.
- UI không gọi API; hook điều phối trạng thái, service lấy dữ liệu và ánh xạ DTO sang model.
- Mọi request REST phải đi qua `shared/lib/apiClient.ts`; cấu hình API origin bằng `NEXT_PUBLIC_API_BASE_URL` (local backend mặc định `https://localhost:7068`).
- Local development: copy `.env.example` to `.env.local`; backend chỉ lắng nghe HTTPS trên cổng `7068` và Development cho phép frontend origin `http://localhost:3000`.
- Dự án vẫn export tĩnh; route groups `(site)`, `(auth)` và `(checkout)` cung cấp layout riêng mà không làm đổi URL.
- Các nút gọi điện, tìm kiếm và về đầu trang được dùng trên các trang khách hàng; trang chủ giữ thanh tìm kiếm hiện có.
- Feature `auth` dùng API đăng nhập Identity và đăng ký Customer kèm hồ sơ khách (họ tên, quốc tịch, điện thoại, ngày sinh); access token chỉ được lưu trong session của tab hiện tại.
- Feature `admin` xác minh vai trò qua `GET /api/Users/me`; frontend role check chỉ điều khiển giao diện, API quản trị vẫn phải tự bảo vệ bằng authorization.
- Admin hiện quản lý phòng, hạng phòng, tiện nghi, ảnh Cloudinary, đặt phòng, lịch giá theo mùa và tài khoản lễ tân qua API. Tải ảnh qua API backend; backend kiểm tra loại/dung lượng, ký yêu cầu Cloudinary và lưu `public_id`/URL trong PostgreSQL. Ảnh hạng phòng được quản lý ngay trong form hạng phòng, ảnh phòng trong form phòng; trang thư viện ảnh riêng chỉ quản lý ảnh dùng chung của khách sạn. Xóa ảnh sẽ xóa asset trên Cloudinary và metadata. Lịch giá được lưu thành bản nháp theo năm và chỉ thay lịch đang áp dụng sau khi quản trị viên kích hoạt; đặt phòng lưu lại giá từng đêm để giữ nguyên lịch sử và hiển thị bảng phân tích giá. Đặt phòng tại quầy bắt đầu ở trạng thái chờ xác nhận; nhân viên xác nhận và xếp phòng bằng các thao tác hiện có. Không hiển thị thao tác khóa/xóa nhân viên vì backend chưa hỗ trợ.
- Backend đọc `Cloudinary:CloudName`, `Cloudinary:ApiKey` và `Cloudinary:ApiSecret` từ cấu hình bảo mật/User Secrets hoặc Azure Key Vault; không đặt secret ở biến `NEXT_PUBLIC_*`. Ảnh thư viện công khai tải từ `GET /api/HotelImages/gallery`; trang web vẫn dùng ảnh tĩnh dự phòng khi backend chưa có ảnh hoặc không kết nối được. Trong trình quản lý ảnh, ảnh đầu tiên theo `DisplayOrder` là ảnh chính; quản trị viên có thể đặt ảnh khác làm ảnh chính hoặc thay ảnh tại đúng vị trí hiện tại.
- Menu quản trị dùng Ant Design `Menu` dạng inline trong sidebar, có nhóm chức năng; `AntdRegistry` được bọc ở root layout để SSR styles hoạt động với App Router. Thông báo thao tác dùng `useAppNotification` và `NotificationProvider` chung để thống nhất vị trí, thời lượng và giao diện; cảnh báo cần lưu lại trong ngữ cảnh form vẫn hiển thị inline.
- Tiện nghi được quản lý theo nhóm có biểu tượng và danh sách chi tiết; tên chi tiết trong cùng nhóm không được trùng không phân biệt hoa/thường. Nhóm mới cần ít nhất một tiện nghi.
- Mỗi nhóm chỉ gán cho tối đa một hạng phòng và xuất hiện trong tab tương ứng; nhóm mới nằm trong tab chưa gán. Không thể xóa nhóm đang được sử dụng. Migration sao chép nhóm từng được dùng chung để bảo toàn chi tiết của từng hạng phòng.
- Form sửa hạng phòng chia theo tab thông tin chung, tiện nghi, giá theo mùa và hình ảnh; tab tiện nghi hiển thị nhóm và tiện nghi đang chọn, tab giá đọc lịch năm đã kích hoạt theo đúng hạng phòng.
- Khoảng ngày trong lịch giá dùng ngày ISO `YYYY-MM-DD` không kèm múi giờ; form hiển thị `DD/MM/YYYY` và các khoảng được sắp xếp theo ngày bắt đầu.
- Khoảng ngày áp dụng giữa các mùa không được chồng lấn; form cảnh báo trước khi gửi và backend từ chối bản nháp bị trùng ngày.
- Form lịch giá hiển thị mỗi mùa trong một tab riêng; khi thêm mùa, tab mới tự được chọn.
- Lưu bản nháp giá không đóng drawer chỉnh sửa hoặc đổi tab mùa hiện tại; dữ liệu trả về được cập nhật tại chỗ để tiếp tục nhập.
- Tên mùa có thể chọn từ danh sách gợi ý hoặc nhập/chỉnh sửa tự do; mùa mới ưu tiên gợi ý chưa dùng.
- Chọn tên mùa có cấu hình sẽ tự điền khoảng ngày mặc định theo năm đang chỉnh; khoảng ngày vẫn có thể sửa, còn Giỗ Tổ để trống để người dùng tự chọn.
- Danh sách phòng và tiện nghi hiển thị ID làm mã nội bộ; mã phòng khác với số phòng.
- Mã hạng phòng là ID số do backend tạo khi lưu và không đổi theo tên. Mã chữ cũ được lưu riêng để giữ đường dẫn phòng tĩnh hiện có; các hạng phòng mới chưa có trang chi tiết tĩnh tương ứng.
- Trang chủ, danh sách và trang chi tiết phòng lấy ảnh hạng phòng từ `GET /api/RoomTypes`, theo thứ tự quản trị; không có ảnh thì hiển thị thông báo thay vì ảnh demo. Route chi tiết và nội dung khác vẫn dùng dữ liệu tĩnh để giữ static export.
- Trang chủ luôn giữ carousel duyệt phòng. Tìm phòng gửi bộ lọc ngày/khách bằng native GET đến `/phong`; trang này hiển thị danh sách duyệt phòng khi không có tiêu chí tìm kiếm và kết quả từ `GET /api/Bookings/availability` khi có query. Nút đặt phòng mở `/dat-phong`, tải lại báo giá hiện có và hỗ trợ bước chọn giá, nhập thông tin khách (họ tên, số điện thoại bắt buộc; email và yêu cầu đặc biệt tùy chọn), cùng giao diện bước thanh toán. Khách có thể chọn phương thức mong muốn trên giao diện; lựa chọn chưa được gửi lên backend, form chưa gửi yêu cầu tạo booking, không tự tạo gói giá hoặc giả lập giao dịch. Tồn kho và giá vẫn cần nhân viên xác nhận vì chưa đồng bộ KiotViet.
- Quy định chung trên trang chi tiết phòng được cấu hình tĩnh trong `config/roomsPage.ts`, không lưu database.
- Nội dung, SEO, menu và liên hệ đặt trong `config/` hoặc `data/`, không hardcode trong JSX.
- Màu, font và spacing dùng token trong `styles/tokens.css`; component mới ưu tiên utility Tailwind.
- Font tiêu đề thương hiệu ưu tiên Times New Roman để dấu tiếng Việt hiển thị đầy đủ.
- TypeScript bật `strict`; không dùng `any`. Component nên nhỏ hơn khoảng 150 dòng và chỉ có một trách nhiệm.

## Triển khai Ubuntu

- Cấu hình Docker Compose, Caddy, PostgreSQL và hướng dẫn backup/restore nằm trong [`deploy/`](../deploy/README.md); Docker deployment chạy Next.js server, không bật `GITHUB_PAGES`.
- Database production dùng PostgreSQL được Supabase quản lý; API kết nối bằng connection string bí mật ở backend, không truy cập PostgreSQL trực tiếp từ trình duyệt.
- Giữ nguyên cấu hình static export và GitHub Pages hiện có; thay đổi deployment server không được làm đổi `basePath` hoặc output tĩnh.
- `PUBLIC_ORIGIN` là origin trình duyệt dùng cho CORS và được build vào `NEXT_PUBLIC_API_BASE_URL`; Caddy chuyển tiếp `/api/*` đến API và các đường dẫn còn lại đến frontend.
- Secret PostgreSQL và Cloudinary chỉ đặt trong `deploy/.env` trên máy deploy; không commit file này hoặc đưa secret vào biến `NEXT_PUBLIC_*`.

## Thêm feature mới

1. Tạo `src/features/<feature-name>/` cùng `components/`, `hooks/`, `services/`, `types.ts` và `index.ts`.
2. Thêm model/DTO riêng vào `types.ts`; thêm dữ liệu tĩnh riêng vào `data/` nếu cần.
3. Viết service để đọc dữ liệu hoặc gọi `apiClient`, đồng thời ánh xạ DTO sang model.
4. Đặt điều phối trạng thái trong hook; không gọi API từ component UI.
5. Tạo component hiển thị loading, lỗi và empty state; lấy nội dung thay đổi từ config/data.
6. Export đúng phần công khai qua `index.ts`, rồi ghép feature trong route.
7. Chạy `npm run lint`, `npm run typecheck` và `npm run build`.

## Quy ước đặt tên

- Component/type: `PascalCase`; hook: `useXxx`; hàm, service và biến: `camelCase`.
- Tên feature/folder: `kebab-case`; public entry của feature: `index.ts`.
- Dùng CSS variables/design tokens cho thiết kế dùng chung; tránh file `utils` gom nhiều trách nhiệm.
