"use client";

import clsx from "clsx";
import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps } from "$form/FormItem/FormItem.utils";
import Icon from "$uikit/Icon/Icon";
import type { InputFileProps, FileItemsProps } from "./InputFile.types";
import { formatFileSize, isSameFile, matchesAccept, setInputFiles } from "./InputFile.utils";

import "./InputFile.css";

function FileItems({ files, disabled, bulleted, removeLabel, onRemove, className, ...listProps }: FileItemsProps) {
  return (
    <ul className={clsx("ds-input-file__files", className)} {...listProps}>
      {files.map((file, index) => (
        <li key={`${file.name}-${file.size}-${file.lastModified}`} className="ds-input-file__file">
          <div className="ds-input-file__file__row">
            {!bulleted && <Icon src="file" className="ds-input-file__file__icon" />}
            <span className="ds-input-file__file__name">{file.name}</span>
            <span className="ds-input-file__file__size">{formatFileSize(file.size)}</span>
            <button
              type="button"
              className="ds-input-file__file__remove"
              disabled={disabled}
              aria-label={removeLabel(file.name)}
              onClick={() => onRemove(index)}
            >
              <Icon src="trash" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function InputFile({
  id,
  size = "md",
  value,
  defaultValue,
  onChange,
  multiple,
  accept,
  placeholder = multiple ? "Select files…" : "Select a file…",
  icon,
  uploadLabel = "Upload",
  dropLabel,
  countLabel = (count) => `${count} files`,
  removeLabel = (fileName) => `Remove ${fileName}`,
  ...restProps
}: InputFileProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [formItemProps, inputProps] = splitFormItemProps(restProps);
  const { label, invisibleLabel, error, disabled } = formItemProps;
  const [innerFiles, setInnerFiles] = useState<File[]>(defaultValue ?? []);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const focusIndex = useRef<number>(null);
  const files = value ?? innerFiles;
  const hasFiles = files.length > 0;
  const isExtraLarge = size === "xl";
  const filesId = `${inputId}-files`;
  const dropText = dropLabel ?? (multiple ? "Drag files" : "Drag a file");

  useEffect(() => {
    setInputFiles(inputRef.current, files);
  }, [files]);

  useEffect(() => {
    if (focusIndex.current === null) return;

    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>(".ds-input-file__file__remove");

    (buttons?.[focusIndex.current] ?? inputRef.current)?.focus();
    focusIndex.current = null;
  }, [files]);

  const applyFiles = (nextFiles: File[]) => {
    if (value === undefined) setInnerFiles(nextFiles);
    onChange?.(nextFiles);
  };

  const addFiles = (pickedFiles: File[]) => {
    const newFiles = multiple
      ? pickedFiles.filter((picked) => !files.some((file) => isSameFile(file, picked)))
      : pickedFiles.slice(0, 1);

    if (newFiles.length === 0) {
      setInputFiles(inputRef.current, files);
      return;
    }

    applyFiles(multiple ? [...files, ...newFiles] : newFiles);
  };

  const removeFile = (index: number) => {
    focusIndex.current = Math.min(index, files.length - 2);
    applyFiles(files.filter((_, fileIndex) => fileIndex !== index));
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(event.target.files as FileList));
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) setDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) addFiles(Array.from(event.dataTransfer.files).filter((file) => matchesAccept(file, accept)));
  };

  const input = (
    <input
      ref={inputRef}
      className="ds-input-file__input"
      id={inputId}
      type="file"
      multiple={multiple}
      accept={accept}
      disabled={disabled}
      aria-label={invisibleLabel ? label : undefined}
      aria-invalid={error && !disabled ? true : undefined}
      aria-describedby={`${inputId}-message`}
      onChange={handleChange}
      {...inputProps}
    />
  );

  return (
    <FormItem id={inputId} {...formItemProps} size={isExtraLarge ? "md" : size}>
      <div
        className={clsx(
          "ds-input-file",
          `ds-input-file--size-${size}`,
          hasFiles && "ds-input-file--has-files",
          dragging && "ds-input-file--dragging",
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isExtraLarge ? (
          <>
            {hasFiles && (
              <FileItems
                ref={listRef}
                bulleted
                files={files}
                disabled={disabled}
                removeLabel={removeLabel}
                onRemove={removeFile}
              />
            )}

            <div className="ds-input-file__drop">
              {icon && <Icon src={icon} className="ds-input-file__icon" />}
              <span className="ds-input-file__drop__label">{dropText}</span>
              <span className="ds-input-file__button">{uploadLabel}</span>
              {input}
            </div>
          </>
        ) : (
          <>
            <span className="ds-input-file__button">
              {uploadLabel}
              {input}
            </span>

            {hasFiles ? (
              <>
                <button type="button" className="ds-input-file__trigger" popoverTarget={filesId} disabled={disabled}>
                  <span className="ds-input-file__trigger__text">
                    {files.length === 1 ? files[0].name : countLabel(files.length)}
                  </span>
                  <Icon src="chevron-down" className="ds-input-file__trigger__icon" />
                </button>

                <FileItems
                  ref={listRef}
                  id={filesId}
                  popover="auto"
                  files={files}
                  disabled={disabled}
                  removeLabel={removeLabel}
                  onRemove={removeFile}
                />
              </>
            ) : (
              <>
                <span className="ds-input-file__placeholder">{placeholder}</span>
                {icon && <Icon src={icon} className="ds-input-file__icon" />}
              </>
            )}
          </>
        )}
      </div>
    </FormItem>
  );
}
