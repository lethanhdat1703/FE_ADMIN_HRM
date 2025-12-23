import React from "react";
import { Form, Button, Row, Col, InputGroup, Table } from "react-bootstrap";

const Fillter = (props) => {
  const { pendingApproval, setPendingApproval } = props;
  return (
    <>
      <Col xs={6} md="auto">
        <Form.Select
          value={pendingApproval || ""}
          onChange={(e) => setPendingApproval(e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="0">Đi muộn</option>
          <option value="1">Về sớm </option>
        </Form.Select>
      </Col>
    </>
  );
};

export default Fillter;
