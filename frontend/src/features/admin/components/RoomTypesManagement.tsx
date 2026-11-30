"use client";

import useRoomTypesManagement from "../hooks/useRoomTypesManagement";
import styles from "./RoomTypesManagement.module.css";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export default function RoomTypesManagement() {
  const {
    roomTypes,
    includeInactive,
    setIncludeInactive,
    isLoading,
    errorMessage,
    retry,
  } = useRoomTypesManagement();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Hạng phòng</h1>
        <p>Danh sách hạng phòng trong hệ thống.</p>
      </header>

      <section className={styles.panel} aria-label="Danh sách hạng phòng">
        <div className={styles.toolbar}>
          <label className={styles.filter}>
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(event) => setIncludeInactive(event.target.checked)}
            />
            Hiện cả hạng phòng ngừng kinh doanh
          </label>
          <button className={styles.button} type="button" onClick={retry}>
            Tải lại
          </button>
        </div>

        {isLoading ? (
          <p className={styles.message} role="status">Đang tải hạng phòng...</p>
        ) : errorMessage ? (
          <div className={styles.error} role="alert">
            <p>{errorMessage}</p>
            <button className={styles.button} type="button" onClick={retry}>
              Thử lại
            </button>
          </div>
        ) : roomTypes.length === 0 ? (
          <p className={styles.message}>Chưa có hạng phòng nào.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Tên hạng phòng</th>
                  <th>Giá mỗi đêm</th>
                  <th>Diện tích</th>
                  <th>Số phòng</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {roomTypes.map((roomType) => (
                  <tr key={roomType.id}>
                    <td>{roomType.code}</td>
                    <td>{roomType.name}</td>
                    <td>{currencyFormatter.format(roomType.basePricePerNight)}</td>
                    <td>{roomType.areaSqm} m²</td>
                    <td>{roomType.roomCount}</td>
                    <td>{roomType.isActive ? "Đang kinh doanh" : "Ngừng kinh doanh"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
