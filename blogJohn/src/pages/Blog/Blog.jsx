import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../../components/ui/Card/Card.jsx";
import { SubscribeForm } from "../../components/ui/SubscribeForm/SubscribeForm.jsx";


export const Blog = () => {
  const [posts, setPosts] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchPosts = async () => {
      const response = await fetch(`http://localhost:3000/posts`);

      if (!response.ok) {
        throw new Error("Ошибка загрузки данных");
      }
      const data = await response.json();

      setPosts(data);
    };
    fetchPosts();
  }, []);

  return (
    <div className="sm:max-w-[858px] ml-auto mr-auto pt-6 sm:pt-36 pl-3 pr-3 sm:pl-0 sm:pr-0 mb-6 sm:mb-8">
      <h2 className="mt-3 sm:mt-[18px] text-3xl sm:text-[44px] text-black font-bold mb-4">
        BLOG
      </h2>

      {posts &&
        posts.map((post, index) => (
          <Card
            key={post.id || index}
            data={post}
            variant="postBlog"
            onOpenDetails={() => navigate(`/post-details/${post.id}`)}
          />
        ))} 
        <SubscribeForm />     
    </div>
  );
};
