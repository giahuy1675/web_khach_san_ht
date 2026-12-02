# Kiến trúc frontend

## Bối cảnh và lựa chọn

- Dự án: website giới thiệu River Hotel Hà Tiên, quy mô nhỏ.
- Stack: Next.js 16 App Router, TypeScript strict, Tailwind CSS 4.
- Deploy: static export lên GitHub Pages; backend ASP.NET Core API được cấu hình qua biến môi trường; auth email/mật khẩu thuộc feature `auth`.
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
│   ├── (site)/
│   │   ├── phong/               # Danh sách và chi tiết phòng
│   │   ├── layout.tsx           # Header/footer website
│   │   └── page.tsx             # Ghép các feature trang chủ
│   ├── admin/
│   │   ├── layout.tsx           # Khung quản trị dùng chung giữa các phân hệ
│   │   ├── gia-theo-mua/page.tsx # Quản lý lịch giá phòng theo năm và mùa
│   │   ├── phong/page.tsx       # Quản lý phòng vật lý
│   │   ├── hang-phong/page.tsx  # Quản lý hạng phòng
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
│   │   │   ├── AmenitiesManagement.tsx
│   │   │   ├── AmenityEditorDrawer.tsx
│   │   │   ├── BookingsManagement.tsx
│   │   │   ├── BookingsTable.tsx
│   │   │   ├── BookingDetails.tsx
│   │   │   ├── BookingRoomAssignmentModal.tsx
│   │   │   ├── StaffManagement.tsx
│   │   │   ├── SeasonalPricingManagement.tsx
│   │   │   ├── AnnualRatePlanEditor.tsx
│   │   │   └── AnnualRatePlanOverview.tsx
│   │   ├── hooks/
│   │   │   ├── useRoomsManagement.ts
│   │   │   ├── useRoomTypesManagement.ts
│   │   │   ├── useAmenitiesManagement.ts
│   │   │   ├── useBookingsManagement.ts
│   │   │   ├── useBookingCreation.ts
│   │   │   ├── useSeasonalPricingManagement.ts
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
│       ├── data/rooms.ts
│       ├── hooks/useRooms.ts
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
- Dự án vẫn export tĩnh; route groups `(site)` và `(auth)` cung cấp layout riêng mà không làm đổi URL.
- Feature `auth` dùng API đăng nhập Identity và đăng ký Customer kèm hồ sơ khách (họ tên, quốc tịch, điện thoại, ngày sinh); access token chỉ được lưu trong session của tab hiện tại.
- Feature `admin` xác minh vai trò qua `GET /api/Users/me`; frontend role check chỉ điều khiển giao diện, API quản trị vẫn phải tự bảo vệ bằng authorization.
- Admin hiện quản lý phòng, hạng phòng, tiện nghi, đặt phòng, lịch giá theo mùa và tài khoản lễ tân qua API. Lịch giá được lưu thành bản nháp theo năm và chỉ thay lịch đang áp dụng sau khi quản trị viên kích hoạt; đặt phòng lưu lại giá từng đêm để giữ nguyên lịch sử và hiển thị bảng phân tích giá. Đặt phòng tại quầy bắt đầu ở trạng thái chờ xác nhận; nhân viên xác nhận và xếp phòng bằng các thao tác hiện có. Không hiển thị thao tác khóa/xóa nhân viên vì backend chưa hỗ trợ.
- Menu quản trị dùng Ant Design `Menu` dạng inline trong sidebar, có nhóm chức năng; `AntdRegistry` được bọc ở root layout để SSR styles hoạt động với App Router. Thông báo thao tác dùng `useAppNotification` và `NotificationProvider` chung để thống nhất vị trí, thời lượng và giao diện; cảnh báo cần lưu lại trong ngữ cảnh form vẫn hiển thị inline.
- Danh sách phòng đọc public room types từ `GET /api/RoomTypes`; route chi tiết vẫn dùng dữ liệu tĩnh để giữ static export.
- Nội dung, SEO, menu và liên hệ đặt trong `config/` hoặc `data/`, không hardcode trong JSX.
- Màu, font và spacing dùng token trong `styles/tokens.css`; component mới ưu tiên utility Tailwind.
- TypeScript bật `strict`; không dùng `any`. Component nên nhỏ hơn khoảng 150 dòng và chỉ có một trách nhiệm.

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
