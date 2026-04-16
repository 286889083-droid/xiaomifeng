// Mock Firebase services since user declined setup
export const auth = {
  currentUser: { uid: "guest-user", displayName: "访客用户", photoURL: null },
  onAuthStateChanged: (callback: any) => {
    callback({ uid: "guest-user", displayName: "访客用户", photoURL: null });
    return () => {};
  },
  signOut: async () => {
    console.log("Mock sign out");
  }
};

export const db = {}; // Not used in local mode

export const signIn = async () => {
  console.log("Mock sign in");
};

export const signOut = async () => {
  console.log("Mock sign out");
};
