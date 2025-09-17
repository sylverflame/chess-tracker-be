class Chesscom {
  static userLoggedIn: boolean = false;

  static setisLoggedIn = (status: boolean) => {
    Chesscom.userLoggedIn = status;
  };
}

export default Chesscom;
