#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Chrome 插件打包脚本
"""
import os
import shutil
import zipfile
from pathlib import Path

def main():
    print("=" * 40)
    print("Chrome 插件打包脚本")
    print("=" * 40)
    print()

    # 设置变量
    plugin_dir = Path(r"d:\Project\workbuddyProject\something\chrome-txt-reader-plugin")
    package_dir = plugin_dir / "package"
    zip_file = plugin_dir / "chrome-txt-reader-plugin.zip"

    # 清理旧的打包目录
    print("[1/4] 清理旧的打包目录...")
    if package_dir.exists():
        shutil.rmtree(package_dir)

    # 创建打包目录
    print("[2/4] 创建打包目录...")
    package_dir.mkdir(parents=True, exist_ok=True)

    # 需要复制的文件和目录
    items_to_copy = [
        "manifest.json",
        "icons",
        "lib",
        "src",
        "background",
        "reader",
        "shelf.html",
        "shelf.css",
        "shelf.js",
        "options",
    ]

    # 复制文件
    print("[3/4] 复制必需文件...")
    for item in items_to_copy:
        src = plugin_dir / item
        dst = package_dir / item
        if src.exists():
            if src.is_dir():
                shutil.copytree(src, dst)
                print(f"  复制目录: {item}")
            else:
                shutil.copy2(src, dst)
                print(f"  复制文件: {item}")
        else:
            print(f"  警告: {item} 不存在")

    # 打包成 ZIP 文件
    print("[4/4] 打包成 ZIP 文件...")
    with zipfile.ZipFile(zip_file, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(package_dir):
            for file in files:
                file_path = Path(root) / file
                arcname = file_path.relative_to(package_dir)
                zf.write(file_path, arcname)

    print()
    print("=" * 40)
    print("打包完成！")
    print("=" * 40)
    print()
    print(f"ZIP 文件位置: {zip_file}")
    print()
    print("安装方法:")
    print("1. 打开 Chrome 浏览器")
    print("2. 访问 chrome://extensions/")
    print("3. 开启'开发者模式'")
    print("4. 点击'加载已解压的扩展程序'")
    print(f"5. 选择 ZIP 文件: {zip_file}")
    print()

if __name__ == "__main__":
    main()
