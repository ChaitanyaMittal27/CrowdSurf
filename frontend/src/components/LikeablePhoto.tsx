import styled from "styled-components";
import { apiUrl } from "../lib/api";

type LikeablePhotoProps = {
  photoID: string;
  likeCount: number;
  activeTicketId: boolean;
  userHasLiked: boolean;
  handleToggleLike: (photoID: string) => void;
  onPhotoClick: (photoID: string) => void;
};

export const LikeablePhoto = ({
  photoID,
  likeCount,
  activeTicketId,
  userHasLiked,
  handleToggleLike,
  onPhotoClick,
}: LikeablePhotoProps) => {
  return (
    <Wrapper>
      <Photo
        key={photoID}
        className="small-photo"
        src={apiUrl(`/api/photos/${photoID}`)}
        alt=""
        onClick={() => onPhotoClick(photoID)}
        style={{ cursor: "pointer" }}
      />
      {activeTicketId && (
        <LikeButton
          type="button"
          className={`button ${userHasLiked ? "button-primary" : "button-secondary"}`}
          onClick={() => void handleToggleLike(photoID)}
        >
          {likeCount}👍
        </LikeButton>
      )}
    </Wrapper>
  );
};

const LikeButton = styled.button`
  position: relative;
  transform-origin: center center;
  bottom: 2rem;
  left: -1rem;
  margin: -4rem -4rem;

  &:hover {
    filter: brightness(110%);
    transition: 100ms;
    transform: scale(98%);
  }

  &:active {
    transform: scale(95%);
  }
  transition: 100ms;
`;

const Wrapper = styled.div``;

const Photo = styled.img`
  transition: 300ms;
  border-radius: 5px;
  min-width: 10rem;
  max-width: 20rem;
  height: 15rem;
  object-fit: cover;
  margin-right: 0.5rem;
  &:hover {
    filter: brightness(110%);
    transition: 600ms;
  }
  transition: 600ms;
`;
