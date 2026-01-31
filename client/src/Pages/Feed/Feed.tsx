import { AddAPhoto, Comment, Favorite, MoreVert } from "@mui/icons-material";
import {
  Avatar,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardMedia,
  IconButton,
  Typography,
} from "@mui/material";
import { red } from "@mui/material/colors";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AddEditPostDialog } from "../../components/AddEditPostDialog";
import s from "./Feed.module.scss";
import apiService from "../../service/apiService";
import { CommentResponse, PostResponse } from "../../types/Post";
import { ApiResponse } from "../../types/Api";
import { formattedDate } from "../../util/helper";
import { AddEditCommentDialog } from "../../components/AddEditCommentDialog";
import { useDispatch } from "react-redux";
export const Feed = () => {
  const dispatch = useDispatch();

  const [posts, setPosts] = useState<PostResponse[]>([]);
  const [addEditPostDialog, setAddEditPostDialog] = useState<{
    open: boolean;
    post: PostResponse | null;
  }>({
    open: false,
    post: null,
  });
  const [addEditCommentDialog, setAddEditCommentDialog] = useState<{
    open: boolean;
    post: PostResponse | null;
  }>({
    open: false,
    post: null,
  });

  const fetchPosts = async () => {
    const resData = await apiService<ApiResponse<PostResponse[]>>({
      endPoint: `${process.env.REACT_APP_API_URL}/post`,
      method: "GET",
      dispatch,
    });
    if (resData && resData.success && resData.data) {
      setPosts(resData.data);
    }
  };

  const postLike = async (postId: string) => {
    const resData = await apiService<
      ApiResponse<{ totalLikes: string[]; isLikeByCurrentUser: boolean }>
    >({
      endPoint: `${process.env.REACT_APP_API_URL}/post/like/${postId}`,
      method: "PUT",
    });

    if (resData && resData.success && resData.data) {
      setPosts((prev) => {
        const updatedPost = prev.find((x) => x._id === postId);
        if (updatedPost) {
          updatedPost.likes = resData.data?.totalLikes!!;
          updatedPost.isLikeByCurrentUser = resData.data?.isLikeByCurrentUser!!;
        }
        return prev.map((x) => (x._id === postId ? { ...updatedPost!! } : x));
      });
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleCommentSubmit = (comment: CommentResponse, postId: string) => {
    setPosts((prev) => {
      const updatedPost = prev.find((x) => x._id === postId);
      if (updatedPost) {
        updatedPost.comment.push(comment);
      }
      return prev.map((x) => (x._id === postId ? { ...updatedPost!! } : x));
    });
  };
  return (
    <>
      <div className={s.addPostBtn}>
        <Button
          className={s.primaryButton}
          onClick={() =>
            setAddEditPostDialog({
              open: true,
              post: null,
            })
          }
        >
          <AddAPhoto />
          Add Post
        </Button>
      </div>

      <div className={s.container}>
        {posts.map((post) => (
          <Card className={s.mediaCard} key={post._id}>
            <CardHeader
              avatar={
                <Avatar sx={{ bgcolor: red[500] }} aria-label="recipe">
                  {post.email.charAt(0).toLocaleUpperCase()}
                </Avatar>
              }
              action={
                <IconButton
                  aria-label="settings"
                  onClick={() => {
                    setAddEditPostDialog({
                      open: true,
                      post,
                    });
                  }}
                >
                  <MoreVert />
                </IconButton>
              }
              title={post.email}
              subheader={formattedDate(new Date(post.createdAt?.toString()))}
            />

            {post.mediaType === "video" ? (
              <video autoPlay loop muted className={s.mediaContainer}>
                <source src={post.media} type="video/mp4" />
              </video>
            ) : (
              <CardMedia
                component="img"
                className={s.mediaContainer}
                image={post.media}
                alt="Post"
              />
            )}

            <CardContent>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {post.caption}
              </Typography>
            </CardContent>
            <CardActions disableSpacing>
              <IconButton
                aria-label="add to favorites"
                onClick={() => postLike(post._id)}
              >
                <Favorite
                  className={post.isLikeByCurrentUser ? s.primaryLike : ""}
                />
                {post.likes.length}
              </IconButton>
              <IconButton
                aria-label="share"
                onClick={() => {
                  setAddEditCommentDialog({
                    open: true,
                    post,
                  });
                }}
              >
                <Comment /> {post.comment.length}
              </IconButton>
            </CardActions>
          </Card>
        ))}
      </div>

      {createPortal(
        <AddEditPostDialog
          open={addEditPostDialog.open}
          onClose={() => {
            setAddEditPostDialog({
              open: false,
              post: null,
            });
          }}
          post={addEditPostDialog.post}
          handlePostAddUpdate={() => fetchPosts()}
        />,
        document.body
      )}
      {createPortal(
        <AddEditCommentDialog
          open={addEditCommentDialog.open}
          onClose={() => {
            setAddEditCommentDialog({
              open: false,
              post: null,
            });
          }}
          post={addEditCommentDialog.post}
          handleCommentSubmit={handleCommentSubmit}
        />,
        document.body
      )}
    </>
  );
};
