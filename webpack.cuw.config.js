const base = require("./webpack.config.js");

module.exports = {
  ...base,
  devServer: {
    ...base.devServer,
    // Forwards /cuw-api/* to XAMPP so the browser sees a same-origin request.
    // login.php needs no changes.
    proxy: [
      {
        context: ["/cuw-api"],
        target: "https://cuftw.org/cuwapp",
        changeOrigin: true,
        pathRewrite: { "^/cuw-api": "" },
      },
    ],
  },
};