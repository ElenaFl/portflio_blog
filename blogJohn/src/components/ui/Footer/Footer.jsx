export const Footer = () => {
  return (
    <footer className="pt-32 pb-14 sm:pt-40">
      <div className="w-full sm:max-w-[858px] ml-auto mr-auto">
        <div className="mb-6">
          <div className="flex justify-center items-center gap-3">
            <img
              src="/images/insta.svg"
              alt="Instagram"
              className="w-[24px] h-[24px] sm:w-[30px] sm:h-[30px] object-cover"
            />
            <img
              src="/images/github.webp"
              alt="GitHub"
              className="w-[24px] h-[24px] sm:w-[32px] sm:h-[32px] object-cover"
            />
          </div>
        </div>
        <p className="text-sm text-black text-center">
          Copyright © {new Date().getFullYear()} All rights reserved{" "}
        </p>
      </div>
    </footer>
  );
};
