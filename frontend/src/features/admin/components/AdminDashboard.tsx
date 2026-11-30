import Link from "next/link";
import styles from "./AdminDashboard.module.css";

const adminModules = [
  {
    number: "02",
    title: "Đặt phòng",
    description: "Theo dõi yêu cầu đặt phòng và phân phòng.",
  },
  {
    number: "03",
    title: "Nhân viên",
    description: "Quản lý tài khoản và quyền truy cập nhân viên.",
  },
];

export default function AdminDashboard() {
  return (
    <>
      <p className={styles.eyebrow}>BẢNG ĐIỀU KHIỂN</p>
      <h1 className={styles.title}>Tổng quan</h1>
      <p className={styles.intro}>
        Chọn một phân hệ để bắt đầu quản lý dữ liệu khách sạn.
      </p>

      <div className={styles.sectionHeading}>
        <h2>Phân hệ quản lý</h2>
      </div>

      <div className={styles.moduleGrid}>
        <Link className={styles.moduleCard} href="/admin/hang-phong">
          <span className={styles.moduleNumber}>01</span>
          <h3>Hạng phòng</h3>
          <p>Danh sách hạng phòng và trạng thái kinh doanh từ hệ thống.</p>
          <span className={styles.moduleAction}>Mở phân hệ</span>
        </Link>
        {adminModules.map((module) => (
          <section className={styles.moduleCard} key={module.number}>
            <span className={styles.moduleNumber}>{module.number}</span>
            <h3>{module.title}</h3>
            <p>{module.description}</p>
            <span className={styles.comingSoon}>Đang xây dựng</span>
          </section>
        ))}
      </div>
    </>
  );
}
