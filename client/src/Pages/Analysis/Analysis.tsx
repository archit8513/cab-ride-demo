import s from "./Analysis.module.scss";
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  Paper,
} from "@mui/material";
import {
  RequestAnalysisApiResponse,
  RequestAnalysisData,
} from "../../types/Cab";
import apiService from "../../service/apiService";
import { ApiResponse } from "../../types/Api";
import { ToasterNotify } from "../../components/Toster";
import {
  AirplanemodeActive,
  AirplanemodeInactive,
  Cancel,
  CheckCircle,
} from "@mui/icons-material";
import { useDispatch } from "react-redux";

interface Data {
  id: number;
  name: string;
  age: number;
}
interface PaginationRequestDto {
  page: number;
  pageSize: number;
  sortBy: keyof RequestAnalysisData;
  sortOrder: "asc" | "desc";
}

export const Analysis = () => {
  const dispatch = useDispatch();
  const [paginationRequest, setPaginationRequest] =
    useState<PaginationRequestDto>({
      page: 0,
      pageSize: 5,
      sortBy: "userName",
      sortOrder: "asc",
    });

  const [analysisData, setAnalysisData] = useState<RequestAnalysisApiResponse>({
    totalRecords: 0,
    data: [],
  });
  const handleSort = (property: keyof RequestAnalysisData) => {
    const isAsc =
      paginationRequest.sortBy === property &&
      paginationRequest.sortOrder === "asc";
    setPaginationRequest((prev) => ({
      ...prev,
      sortOrder: isAsc ? "desc" : "asc",
      sortBy: property,
    }));
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPaginationRequest((prev) => ({
      ...prev,
      page: newPage,
    }));
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>
  ) => {
    setPaginationRequest((prev) => ({
      ...prev,
      page: 0,
      pageSize: parseInt(event.target.value, 10),
    }));
  };

  const fetchAnalysisData = async () => {
    const resData = await apiService<ApiResponse<RequestAnalysisApiResponse>>({
      endPoint: `${process.env.REACT_APP_API_URL}/requests/analysis?page=${paginationRequest.page}&pageSize=${paginationRequest.pageSize}&sortBy=${paginationRequest.sortBy}&sortOrder=${paginationRequest.sortOrder}`,
      method: "GET",
      dispatch,
    });

    if (resData && resData.success && resData.data) {
      setAnalysisData(resData.data);
    } else {
      ToasterNotify({
        errors: [resData?.error],
      });
    }
  };

  useEffect(() => {
    fetchAnalysisData();
  }, [paginationRequest]);

  return (
    <Paper>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel
                  active={paginationRequest.sortBy === "_id"}
                  direction={paginationRequest.sortOrder}
                  onClick={() => handleSort("_id")}
                >
                  Sr No.
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={paginationRequest.sortBy === "userName"}
                  direction={paginationRequest.sortOrder}
                  onClick={() => handleSort("userName")}
                >
                  User
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={paginationRequest.sortBy === "pickUpLocation"}
                  direction={paginationRequest.sortOrder}
                  onClick={() => handleSort("pickUpLocation")}
                >
                  PickUp Location
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={paginationRequest.sortBy === "dropOffLocation"}
                  direction={paginationRequest.sortOrder}
                  onClick={() => handleSort("dropOffLocation")}
                >
                  Drop Location
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={paginationRequest.sortBy === "driverName"}
                  direction={paginationRequest.sortOrder}
                  onClick={() => handleSort("driverName")}
                >
                  Driver Name
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={paginationRequest.sortBy === "isDeleted"}
                  direction={paginationRequest.sortOrder}
                  onClick={() => handleSort("isDeleted")}
                >
                  Canceled
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {analysisData.data.map((row, index) => (
              <TableRow key={row._id}>
                <TableCell>{row._id}</TableCell>
                <TableCell>{row.userName}</TableCell>
                <TableCell>{row.pickUpLocation}</TableCell>
                <TableCell>{row.dropOffLocation}</TableCell>
                <TableCell>{row.driverName}</TableCell>
                <TableCell>
                  {row.isDeleted ? <CheckCircle /> : <Cancel />}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 15]}
        component="div"
        count={analysisData.totalRecords}
        rowsPerPage={paginationRequest.pageSize}
        page={paginationRequest.page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
};
