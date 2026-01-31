import { Close, CloudUpload } from "@mui/icons-material";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import { Formik } from "formik";
import { useEffect, useState } from "react";
import * as yup from "yup";
import s from "./AddEditPostDialog.module.scss";
import { CreatePostDto, PostResponse } from "../../types/Post";
import { ToasterNotify } from "../Toster";
import apiService from "../../service/apiService";
import { ApiResponse } from "../../types/Api";
import { useDispatch } from "react-redux";

interface PostDialogProps {
  open: boolean;
  onClose: () => void;
  post: PostResponse | null;
  handlePostAddUpdate: () => void;
}

export const AddEditPostDialog = ({
  open,
  onClose,
  post,
  handlePostAddUpdate,
}: PostDialogProps) => {
  const dispatch = useDispatch();
  const [media, setMedia] = useState<File | null>(null);
  const [isEdit, setIsEdit] = useState(false);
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
      setIsEdit(true);
    }
  }, [post]);

  // Handle Save
  const handleSave = async (values: CreatePostDto) => {
    if (!media && !preview) {
      ToasterNotify({ errors: ["Please select a media file."] });
      return;
    }
    const payload = new FormData();
    payload.append("media", values.media);
    payload.append("caption", values.caption);
    const resData = await apiService<ApiResponse<any>>({
      endPoint: `${process.env.REACT_APP_API_URL}/post/${isEdit ? 0 : ""}`,
      method: isEdit ? "PUT" : "POST",
      payload: payload,
      isFormData: true,
      dispatch,
    });
    if (resData && resData.success && resData.data) {
      ToasterNotify({
        success: [resData.message],
      });
      handlePostAddUpdate();
    }
    onClose();
  };

  const handleClose = () => {
    setPreview({
      data: "",
      isVideo: false,
    });
    setMedia(null);
    onClose();
  };

  const postValidationSchema = yup.object({
    caption: yup.string().required("Caption is required"),
    media: yup
      .mixed()
      .test("fileType", "Only images or videos are allowed", (value: any) => {
        if (!value) return false;
        return ["image/png", "image/jpeg", "image/jpg", "video/mp4"].includes(
          value.type
        );
      }),
  });

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <Formik
        initialValues={{
          caption: "",
          mediaType: "",
          media: "",
        }}
        onSubmit={handleSave}
        validationSchema={postValidationSchema}
      >
        {({
          handleSubmit,
          values,
          errors,
          touched,
          handleChange,
          setFieldValue,
        }) => (
          <form onSubmit={handleSubmit}>
            <DialogTitle>
              {post ? "Edit Post" : "Add Post"}
              <IconButton
                onClick={handleClose}
                style={{ position: "absolute", right: 10, top: 10 }}
              >
                <Close />
              </IconButton>
            </DialogTitle>

            <DialogContent className={s.content}>
              {/* Upload Media */}
              <input
                type="file"
                accept="image/*,video/*"
                hidden
                id="upload-media"
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (file) {
                    setFieldValue("media", file);
                    setPreview({
                      data: URL.createObjectURL(file),
                      isVideo: file.type.includes("video"),
                    });
                  }
                }}
              />
              <label htmlFor="upload-media">
                <Button
                  component="span"
                  variant="contained"
                  className={s.primaryButton}
                  startIcon={<CloudUpload />}
                  fullWidth
                >
                  {post ? "Change Media" : "Upload Media"}
                </Button>
              </label>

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
                label="Caption"
                fullWidth
                name="caption"
                variant="outlined"
                value={values.caption}
                error={touched.caption && !!errors.caption}
                helperText={touched.caption && errors.caption}
                onChange={handleChange}
              />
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
