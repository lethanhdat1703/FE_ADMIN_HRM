import React, { useState, useEffect } from "react";
import {
  Container,
  Button,
  Tabs,
  Tab,
  Spinner,
  ProgressBar,
} from "react-bootstrap";
import { toast } from "react-toastify";
import {
  getEmployeeById,
  getEmployeeLogin,
} from "../../../../../services/EmployeeService";
import { registerEmployeeFace } from "../../../../../services/AttendanceService";
import "./DetailEmployeeStyle.scss";
import UpdateEmployeeInfo from "../UpdateEmployee/UpdateEmployeeInfo/UpdateEmployeeInfo";
import PersionalInfomation from "./PersionalInfomation";
import WorkInformation from "./WorkInformation";
import { useLocation, useNavigate } from "react-router-dom";
import { Icon } from "@mdi/react";
import {
  mdiTagHeartOutline,
  mdiEmailOutline,
  mdiSquareEditOutline,
  mdiCameraPlus,
  mdiUpload,
  mdiCloseCircle,
  mdiRefresh,
} from "@mdi/js";

const DetailEmployee = (props) => {
  const { showDetail, setShowDetail, dataUpdate } = props;
  const [showUpdateInfo, setShowUpdateInfo] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [employeeDetails, setEmployeeDetails] = useState({});
  const [loading, setLoading] = useState(true);

  // ====== Face registration state ======
  const [faceFile, setFaceFile] = useState(null);
  const [facePreview, setFacePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [faceRegistered, setFaceRegistered] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const handleShowUpdateInfo = () => setShowUpdateInfo(true);

  useEffect(() => {
    const loadEmployeeData = async () => {
      try {
        let res = !location.state?.employee?.id
          ? await getEmployeeLogin()
          : await getEmployeeById(location.state.employee.id);

        if (res.isSuccess) {
          const employee = res.value;
          const filterActivePositions = employee.employeePositions.filter(
            (p) => p.status === "Active"
          );
          setEmployeeDetails({
            id: employee.id,
            maNv: employee.maNV,
            // avatar & trạng thái face
            faceImageBase64: employee.faceImageBase64 || null,
            faceRegistered: employee.faceRegistered || false,
            name: employee.name,
            email: employee.email,
            phone: employee.phone,
            identityCard: employee.identityCard,
            gender: employee.gender === "Male" ? "Nam" : "Nữ",
            dateOfBirth: employee.dateOfBirth
              ? new Date(
                  new Date(employee.dateOfBirth).getTime() + 7 * 3600 * 1000
                ).toLocaleDateString()
              : "",
            address: employee.address,
            bankName: employee.bankName,
            bankAccountNumber: employee.bankAccountNumber,
            department: employee.employeeDepartments?.[0]?.department?.name,
            position: filterActivePositions
              .map((p) => p.position?.name)
              .join(", "),
            salary: employee.salarys?.find((s) => s.status === "Active")
              ?.salarys,
            level: employee.employeeLevels?.[0]?.level?.name,
          });
          setFaceRegistered(employee.faceRegistered || false);
        } else {
          toast.error("Không tìm thấy thông tin nhân viên");
        }
      } catch {
        toast.error("Lỗi khi tải thông tin nhân viên");
      } finally {
        setLoading(false);
      }
    };
    loadEmployeeData();
  }, [location]);

  const handleDetailEmployee = async (employeeId) => {
    try {
      const res = await getEmployeeById(employeeId);
      if (res.isSuccess) {
        const employee = res.value;
        const filterActivePositions = employee.employeePositions.filter(
          (p) => p.status === "Active"
        );
        setEmployeeDetails((prev) => ({
          ...prev,
          id: employee.id,
          maNv: employee.maNV,
          name: employee.name,
          email: employee.email,
          phone: employee.phone,
          identityCard: employee.identityCard,
          gender: employee.gender === "Male" ? "Nam" : "Nữ",
          dateOfBirth: employee.dateOfBirth
            ? new Date(employee.dateOfBirth).toLocaleDateString()
            : "",
          address: employee.address,
          bankName: employee.bankName,
          bankAccountNumber: employee.bankAccountNumber,
          department: employee.employeeDepartments?.[0]?.department?.name,
          position: filterActivePositions
            .map((p) => p.position?.name)
            .join(", "),
          salary: employee.salarys?.find((s) => s.status === "Active")?.salarys,
          level: employee.employeeLevels?.[0]?.level?.name,
        }));
      } else toast.error("Không tìm thấy thông tin nhân viên.");
    } catch {
      toast.error("Lỗi khi tải thông tin nhân viên.");
    }
  };

  // ====== Face registration handlers ======
  const onSelectFace = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      toast.error("Chỉ hỗ trợ JPEG/PNG");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ảnh > 5MB");
      return;
    }
    setFaceFile(file);
    setFacePreview(URL.createObjectURL(file));
    setLastResult(null);
  };

  const resetFaceForm = () => {
    setFaceFile(null);
    setFacePreview(null);
    setProgress(0);
    setLastResult(null);
  };

  const uploadFace = async () => {
    if (!faceFile) {
      toast.warn("Chọn ảnh trước");
      return;
    }
    if (!employeeDetails.id) {
      toast.error("Thiếu Employee ID");
      return;
    }
    try {
      setUploading(true);
      setProgress(15);
      const res = await registerEmployeeFace(employeeDetails.id, faceFile);
      setProgress(80);
      setFaceRegistered(true);
      setLastResult({
        success: true,
        message: res.data?.message || "Thành công",
      });
      toast.success(res.data?.message || "Đăng ký gương mặt thành công");
      setProgress(100);
      // gọi lại API để lấy file thật (nếu server đã có)
      await handleDetailEmployee(employeeDetails.id);
    } catch (e) {
      const msg =
        e.response?.data?.error ||
        e.response?.data?.message ||
        e.message ||
        "Đăng ký thất bại";
      setLastResult({ success: false, message: msg });
      toast.error(msg);
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 1200);
    }
  };

  if (loading) {
    return (
      <div className="p-4 text-center">
        <Spinner animation="border" size="sm" /> Đang tải...
      </div>
    );
  }

  return (
    <Container fluid className="detail-employee-container row">
      {/* Left panel */}
      <div className="detail-employee-overview col-4">
        <div className="text-center">
          <img
            alt="avatar"
            src={
              employeeDetails.faceImageBase64 ||
              "https://s3-sgn10.fptcloud.com/hrm/general/2024/02/21/male_1708481802690.png"
            }
            className="header-profile-user rounded-circle"
          />
        </div>
        <h4>{employeeDetails.name}</h4>
        <div className="text-secondary">{employeeDetails.position}</div>
        <hr />
        <div className="d-flex align-items-center">
          <Icon
            path={mdiTagHeartOutline}
            size={1}
            className="mr-2 text-muted"
          />
          Mã nhân viên - {employeeDetails.maNv}
        </div>
        <div className="d-flex align-items-center mt-3">
          <Icon path={mdiEmailOutline} size={1} className="mr-2 text-muted" />
          <span style={{ wordBreak: "break-word" }}>
            {employeeDetails.email}
          </span>
        </div>
      </div>

      {/* Right panel */}
      <div className="detail-employee-info col-8">
        <Tabs
          defaultActiveKey="tab-persional-info-employee"
          id="tab-detail-employee"
          className="tab-detail-employee"
        >
          <Tab eventKey="tab-persional-info-employee" title="Cá nhân">
            <div className="row justify-content-between mr-2 mt-3">
              <h5 className="col-md-6">Thông tin cơ bản</h5>
              <Button variant="primary" onClick={handleShowUpdateInfo}>
                <Icon path={mdiSquareEditOutline} size={1} className="mr-1" />
                Cập nhật
              </Button>
            </div>
            <UpdateEmployeeInfo
              showUpdate={showUpdateInfo}
              setShowUpdate={setShowUpdateInfo}
              dataUpdate={employeeDetails}
              fetchListEmployee={() => handleDetailEmployee(employeeDetails.id)}
            />
            <PersionalInfomation employeeDetails={employeeDetails} />
          </Tab>

          <Tab eventKey="work-info" title="Công việc">
            <h5 className="mt-3">Thông tin công việc</h5>
            <WorkInformation employeeDetails={employeeDetails} />
          </Tab>

          <Tab eventKey="face-register" title="Gương mặt">
            <div className="mt-3">
              <h5>Đăng ký gương mặt chấm công</h5>
              <p className="text-muted mb-2">
                Chọn ảnh rõ mặt (JPEG/PNG &lt; 5MB). Sau khi đăng ký thành công
                bạn có thể sử dụng để chấm công kết hợp WiFi.
              </p>

              <div className="d-flex flex-wrap align-items-start">
                <div style={{ width: 220 }}>
                  <div
                    className="border rounded d-flex align-items-center justify-content-center position-relative"
                    style={{
                      width: 200,
                      height: 200,
                      background: "#fafafa",
                      overflow: "hidden",
                    }}
                  >
                    {facePreview ? (
                      <>
                        <img
                          alt="preview"
                          src={facePreview}
                          style={{ width: "100%", objectFit: "cover" }}
                        />
                        <Button
                          variant="light"
                          size="sm"
                          onClick={resetFaceForm}
                          className="position-absolute"
                          style={{ top: 4, right: 4 }}
                          title="Xóa ảnh"
                        >
                          <Icon path={mdiCloseCircle} size={0.8} />
                        </Button>
                      </>
                    ) : (
                      <div className="text-center px-2">
                        <Icon
                          path={mdiCameraPlus}
                          size={2}
                          className="text-muted"
                        />
                        <div className="small mt-2">Chưa chọn ảnh</div>
                      </div>
                    )}
                  </div>
                  <div className="mt-2">
                    <input
                      type="file"
                      accept="image/*"
                      id="faceImageInput"
                      style={{ display: "none" }}
                      onChange={onSelectFace}
                    />
                    <Button
                      variant="outline-secondary"
                      className="w-100"
                      size="sm"
                      onClick={() =>
                        document.getElementById("faceImageInput").click()
                      }
                    >
                      Chọn ảnh
                    </Button>
                  </div>
                </div>

                <div className="ml-4 flex-grow-1" style={{ minWidth: 260 }}>
                  <div className="mb-2">
                    <strong>Trạng thái:</strong>{" "}
                    {employeeDetails.faceRegistered || faceRegistered ? (
                      <span className="text-success">Đã đăng ký</span>
                    ) : (
                      <span className="text-warning">
                        Chưa đăng ký / Cần cập nhật
                      </span>
                    )}
                  </div>

                  {progress > 0 && (
                    <div className="mb-2">
                      <ProgressBar
                        now={progress}
                        label={progress < 100 ? `${progress}%` : "Xong"}
                        animated={progress < 100}
                        striped
                      />
                    </div>
                  )}

                  {lastResult && (
                    <div
                      className={`alert p-2 ${
                        lastResult.success ? "alert-success" : "alert-danger"
                      }`}
                    >
                      {lastResult.message}
                    </div>
                  )}

                  <div className="d-flex">
                    <Button
                      variant="primary"
                      disabled={uploading || !faceFile}
                      onClick={uploadFace}
                      className="mr-2"
                    >
                      {uploading ? (
                        <>
                          <Spinner
                            animation="border"
                            size="sm"
                            className="mr-1"
                          />
                          Đang gửi...
                        </>
                      ) : (
                        <>
                          <Icon path={mdiUpload} size={0.9} className="mr-1" />
                          Đăng ký
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline-secondary"
                      onClick={resetFaceForm}
                      disabled={uploading && !faceFile}
                    >
                      <Icon path={mdiRefresh} size={0.9} className="mr-1" />
                      Làm lại
                    </Button>
                  </div>

                  <ul
                    className="small mt-3 pl-3 text-muted"
                    style={{ lineHeight: 1.3 }}
                  >
                    <li>Nên dùng ảnh chụp chính diện.</li>
                    <li>Nền đơn giản, đủ sáng.</li>
                    <li>Một khuôn mặt duy nhất trong ảnh.</li>
                  </ul>
                </div>
              </div>
            </div>
          </Tab>
        </Tabs>
      </div>
    </Container>
  );
};

export default DetailEmployee;
