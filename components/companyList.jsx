import Image from "next/image";
import { industryList } from "./dropdownItems";

//convert company email suffix to company
export const emailToCompany = {
  aspentech: "AspenTech",
  emerson: "emerson",
  adatafy: "Adatafy",
  appliedcntrl: "Applied Control",
  caltrol: "Caltrol",
  "control-associates.com": "Control Associates",
  controlsouthern: "Control Southern",
  cornerstonecontrols: "Cornerstone Controls",
  eci: "Equipment & Controls (ECI)", //eci.us
  experitec: "Experitec",
  johnhcarter: "John H Carter",
  lakesidecontrols: "Lakeside Process Controls",
  laurentide: "Laurentide Controls",
  neci: "NECI",
  novaspect: "Novaspect",
  proconexdirect: "Proconex",
  puffer: "Puffer-Sweiven",
  remason: "R.E. Mason",
  scalloncontrols: "Scallon Controls",
  spartancontrols: "Spartan Controls",
  vinsonprocess: "Vinson Process Controls",
};

export const targetCompanyList = {
  "Placeholder Company": {
      "industry": industryList[19],
      "companyLogo": (<a><Image src="/placeholder.jpg" width={100} height={100} alt="Placeholder Company" /></a>)
  },
  "Placeholder Company 2": {
      "industry": industryList[7],
      "companyLogo": (<a><Image src="/placeholder2.jpg" width={100} height={100} alt="Placeholder Company" /></a>)
  }
};
