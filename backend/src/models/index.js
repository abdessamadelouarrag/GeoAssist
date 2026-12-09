import User from "./User.js";
import Sector from "./Sector.js";
import Site from "./Site.js";
import Intervention from "./Intervention.js";
import RevokedToken from "./RevokedToken.js";

export { User, Sector, Site, Intervention, RevokedToken };

export async function initModels() {
    await Promise.all([
        User.init(),
        Sector.init(),
        Site.init(),
        Intervention.init(),
        RevokedToken.init()
    ])
}
