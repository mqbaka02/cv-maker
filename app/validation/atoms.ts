import { isValidPhoneNumber } from "libphonenumber-js";

const validateString= (s: string, identifier?: string)=> {
    if (s.trim().length=== 0) {
        if (identifier) return {message: `${identifier} cannot be empty`, valid: false};
        else return {message: "String cannot be empty", valid: false};
    }
    return {message: "", valid: true};
};

const validatePhoneNumber= (s: string, identifier?: string)=> {
    if (isValidPhoneNumber(s))
        return {message: "", valid: true};
    else {
        if (identifier) return {message: `${identifier} is not a valid phone number`, valid: false};
        else return {message: "Not a valid phone number", valid: false};
    }
};

const validateEmail = (s: string, identifier?: string) => {
    const EMAIL_REGEX = /^[A-Za-z0-9_%+'-]+(?:\.[A-Za-z0-9_%+'-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;

    if (s.split('@')[0].length > 64) return {message: `${identifier ? identifier : "Email"} is not a valid email`, valid: false};

    if (!EMAIL_REGEX.test(s)) {
        if (identifier) return {message: `${identifier} is not a valid email`, valid: false};
        else return {message: "Not a valid email", valid: false};
    }

    return {message: "", valid: true};
};

const validateDate= (s: string, identifier?: string)=> {
    const date= new Date(s);
    if (isNaN(date.getTime())) {
        if (identifier) return {message: `${identifier} is not a valid date`, valid: false};
        else return {message: "Not a valid date", valid: false};
    }
    const now= Date.now();
    if (date.getTime() > now) {
        if (identifier) return {message: `${identifier} cannot be in the future`, valid: false};
        else return {message: "Date cannot be in the future", valid: false};
    }
    return {message: "", valid: true};
}

const validateLink= (s: string, identifier?: string)=> {
    try {
        new URL(s);
        return {message: "", valid: true};
    } catch (e) {
        if (identifier) return {message: `${identifier} is not a valid URL`, valid: false};
        else return {message: "Not a valid URL", valid: false};
    }
};

export {
    validateString,
    validatePhoneNumber,
    validateEmail,
    validateDate,
    validateLink
};