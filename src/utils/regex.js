export const regexPatterns = {
    industry: /^[A-Za-z][A-Za-z0-9\s&',.-/]{1,99}$/,
    category: /^[A-Za-z][A-Za-z0-9\s&',.-/]{1,99}$/,
    name: /^[A-Za-z\s.'-]{2,50}$/,
    gst: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
    url: /^(https?:\/\/)?([\w-]+(\.[\w-]+)+)([\/#?]?.*)$/,
    designation: /^[A-Za-z\s.'-]{2,100}$/,
    companyName: /^[A-Za-z\s.'-]{2,100}$/,
    phone:/^[6-9]\d{9}$/,
}