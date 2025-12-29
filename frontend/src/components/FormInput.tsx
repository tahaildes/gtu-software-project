import React from "react";

interface FormInputProps {
  id: string;
  name: string;
  type: string;
  placeholder?: string;
  value: string | boolean;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  onBlur?: () => void;
  className?: string;
  children?: React.ReactNode;
}

const FormInput: React.FC<FormInputProps> = ({
  id,
  name,
  type,
  placeholder,
  value,
  onChange,
  onBlur,
  className,
  children,
}) => {
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value as string}
        onChange={onChange}
        onBlur={onBlur}
        className={`block w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 pr-10 placeholder-gray-400 dark:placeholder-gray-500 focus:border-teal-600 focus:ring-2 focus:ring-teal-600 focus:outline-none ${className}`}
      />
      {children}
    </div>
  );
};

export default FormInput;
