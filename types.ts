export enum DataType {
    REQUEST = "Request",
    RESPONSE = "Response",
    UNSERVED = "Unserved Opportunity",
    SELLER_RESPONSE = "Seller Response",
}

export enum IntegrationType {
    TAM = "TAM",
    HB = "HB",
    PBS = "PBS",
    UAM = "UAM",
    VAST = "VAST",
    S2S = "S2S",
    OPENRTB = "OpenRTB",
}

export enum AdType {
    BANNER = "Banner",
    VIDEO = "Video",
    NATIVE = "Native",
}

export enum Region {
    US_EAST = "US East",
    US_WEST = "US West",
    EUROPE = "Europe",
    APAC = "APAC",
}

export enum Environment {
    CTV = "ctv",
    DESKTOP = "d",
    MOBILE_WEB = "mw",
    MOBILE_APP = "m",
    CLASSIC = "c",
}

export interface FilterState {
    dataType: DataType;
    orgOrDemandName: string;
    domain: string;
    integrationType: IntegrationType;
    adType: AdType;
    region: Region;
    environment: Environment;
    date: string;
}

export interface GeminiResponse {
    audience: "Supply" | "Demand";
    jsonData: object;
}
