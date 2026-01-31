import { Close, CloudUpload } from "@mui/icons-material";
import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import { Formik } from "formik";
import { useEffect, useState } from "react";
import * as yup from "yup";
import s from "./AddEditCommentDialog.module.scss";
import {
  CommentResponse,
  CreateCommentApiResponse,
  CreatePostDto,
  PostResponse,
} from "../../types/Post";
import { ToasterNotify } from "../Toster";
import apiService from "../../service/apiService";
import { ApiResponse } from "../../types/Api";
import { formattedDate, formattedDateWithTime } from "../../util/helper";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../Redux/store";
import { red } from "@mui/material/colors";

interface PostDialogProps {
  open: boolean;
  onClose: () => void;
  post: PostResponse | null;
  handleCommentSubmit: (comment: CommentResponse, postId: string) => void;
}

export const AddEditCommentDialog = ({
  open,
  onClose,
  post,
  handleCommentSubmit,
}: PostDialogProps) => {
  const dispatch = useDispatch();
  const { email } = useSelector((state: RootState) => state.user);
  const [media, setMedia] = useState<File | null>(null);
  const [preview, setPreview] = useState<{ data: string; isVideo: boolean }>({
    data: "",
    isVideo: false,
  });

  useEffect(() => {
    if (post) {
      setPreview({
        data: post.media,
        isVideo: post.mediaType === "video",
      });
    }
  }, [post]);

  // Handle Save
  const handleSave = async (values: { comment: string }) => {
    if (post) {
      const payload = {
        postId: post?._id,
        comment: values.comment,
      };
      const resData = await apiService<ApiResponse<CreateCommentApiResponse>>({
        endPoint: `${process.env.REACT_APP_API_URL}/comment`,
        method: "POST",
        payload: payload,
        dispatch,
      });
      if (resData && resData.success && resData.data) {
        ToasterNotify({
          success: [resData.message],
        });
        handleCommentSubmit(
          {
            _id: resData.data._id,
            text: resData.data.text,
            email: email ?? "",
            createdAt: resData.data.createdAt,
          },
          post._id
        );
      }
    }
  };

  const handleClose = () => {
    setPreview({
      data: "",
      isVideo: false,
    });
    setMedia(null);
    onClose();
  };

  const commentValidationSchema = yup.object({
    comment: yup.string().required("comment is required."),
  });

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <Formik
        initialValues={{
          comment: "",
        }}
        onSubmit={handleSave}
        validationSchema={commentValidationSchema}
      >
        {({ handleSubmit, values, errors, touched, handleChange }) => (
          <form onSubmit={handleSubmit}>
            <DialogTitle>
              Post Comments
              <IconButton
                onClick={handleClose}
                style={{ position: "absolute", right: 10, top: 10 }}
              >
                <Close />
              </IconButton>
            </DialogTitle>

            <DialogContent className={s.content}>
              {/* Media Preview */}
              {preview.data && (
                <div style={{ textAlign: "center" }}>
                  {preview.isVideo ? (
                    <video src={preview.data} controls />
                  ) : (
                    <img
                      src={preview.data}
                      alt="Preview"
                      style={{ borderRadius: 10 }}
                    />
                  )}
                </div>
              )}

              {/* Caption Input */}
              <TextField
                className={s.input}
                label="Comment"
                fullWidth
                name="comment"
                variant="outlined"
                value={values.comment}
                error={touched.comment && !!errors.comment}
                helperText={touched.comment && errors.comment}
                onChange={handleChange}
              />
              <div className={s.commentList}>
                {post?.comment.map((item) => (
                  <Box className={s.commentBox} key={item._id}>
                    <Avatar alt={item.email} sx={{ bgcolor: red[500] }}>
                      {item.email.charAt(0).toLocaleUpperCase()}
                    </Avatar>
                    <Box className={s.commentDetails}>
                      <Typography variant="body2" fontWeight="bold">
                        {item.email}
                      </Typography>
                      <Typography variant="inherit" color="text.secondary">
                        {item.text}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formattedDateWithTime(
                          new Date(item.createdAt.toString())
                        )}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </div>
            </DialogContent>

            <DialogActions>
              <Button className={s.secondaryButton} onClick={handleClose}>
                Cancel
              </Button>
              <Button
                className={s.primaryButton}
                variant="contained"
                type="submit"
              >
                Save
              </Button>
            </DialogActions>
          </form>
        )}
      </Formik>
    </Dialog>
  );
};
