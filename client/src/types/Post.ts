export interface CreatePostDto {
  caption: string;
  media: string;
}
export interface CreateCommentApiResponse {
  _id: string;
  postId: string;
  userId: string;
  text: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommentResponse {
  _id: string;
  email: string;
  text: string;
  createdAt: Date;
}

export interface PostResponse {
  _id: string;
  email: string;
  caption: string;
  media: string;
  mediaType: string;
  likes: string[];
  isLikeByCurrentUser: boolean;
  comment: CommentResponse[];
  createdAt: Date;
}
