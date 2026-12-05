.. beer-app documentation master file, created by
   sphinx-quickstart on Thu Oct 29 10:37:46 2026.
   You can adapt this file completely to your liking, but it should at least
   contain the root `toctree` directive.

Pub'lish documentation
======================

Try the `Pub'lish web preview <oxford/>`_ to explore the map and save visits in your browser.

.. code-block::
      
    _____                                                       _____
   ( ___ )                                                     ( ___ )
    |   |~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~|   |
    |   |   .-,--. ,-.  _   ,-,---.  , .    _,_  .---. ,-_ __,  |   |
    |   |    '|__/   |  |    '|___/ ,' |     |   \___  ' |_|/   |   |
    |   |    .|      |  | .  ,|   \    |     |       \  /| |    |   |
    |   |    `'      `--^-' `-^---'    `--' -'-  `---'  -- --   |   |
    |___|~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~|___|
   (_____)                                                     (_____)
           
                ⠀⠀⠀⠀  ⠀⠀⠀⠀⠀⠀⠀⠀⢀⡀⠀⠀⠀⠀⠀⢀⣀⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
           ⠀⠀⠀⠀⠀⠀   ⠀⠀⢀⣴⣶⣤⣤⣿⣿⣿⣷⡄⠀⠀⣰⣿⣿⣿⣿⣤⣴⣿⣦⡀⠀⠀⠀⠀⠀⠀⠀
   ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣰⣶⣶⣶⣿⣿⣿⣿⣿⣿⣿⡿⣿⣇⡀⠀⣿⠿⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⡆
     ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠹⠿⠿⢿⣿⣿⣿⣿⣿⣿⣿⣿⣆⢻⣿⣷⡈⣴⣿⣿⣿⣿⣿⣿⣿⡿⠟⠛⠟⠃⠀⠀⠀
   ⠀⠀⠀⠀ ⢀⣴⡶⠲⣤⠀⠰⣶⡄⢲⠶⠬⢍⣙⡻⠿⠿⢿⣿⣿⣾⣿⡿⢃⣿⠿⠿⠿⢛⣋⠩⠥⠖⡂⠃⣰⡶⠄⡶⠛⢷⣦⡀
   ⠀⠀⠀⢀⡾⠋⠀⠀⠈⠠⢡⣿⣿⣆⢹⣷⣦⣤⣍⣙⠒⣶⡄⣿⣿⣿⠁⣿⡟⣰⠦⢩⣭⣤⣶⣶⣿⣇⣾⣿⣿⡄⡀⠀  ⠀⠙⣷
   ⠀⠀⠀⣼⠁⠀⠀⠀⠀⠄⣘⡛⠛⠿⣿⣿⣿⣿⣿⣯⣤⣌⠳⠈⣿⠃⠺⠟⢠⠀⣴⣶⣼⣿⣿⣿⣿⠟⠛⢛⣭⣅⠀⠀⠀⠀   ⠈⣧
   ⠀⠀⢠⡇⠀⠀⠀⠀⠂⣰⣿⣿⠋⠀⣴⣤⣬⠙⠛⠻⣿⡿⢠⠀⠀⠀⠀⠀⠘⠀⢿⣿⠛⠉⢡⣴⣶⡄⠈⢻⣿⣿⣆⠣⠀⠀    ⠀⢻
   ⠀⠀⢸⡇⠀⠀⠀⡸⢠⣿⣿⡏⠀⢸⣿⣿⡇⠀⠐⢰⡟⠀⡌⠀⠀⠀⠀⠀⠀⢆⠀⢻⡆⠀⠀⢿⣿⣿⡆ ⠀⢿⣿⣿⡄⢆⠀⠀  ⠀⣸⠇
   ⠀⠀⠘⣷⣄⣀⠀⠁⣾⣿⡿⠀⢠⣿⣿⣿⠁⠀⣠⡿⢀⠀⠁⠀⠀⠀⠀⠀⠀⠈⠈⠈⣿⣆⠀⠘⣿⣿⣧⡀⠈⢿⣿⣷⠘⠀⣀⣴⡿⠋
   ⠀⠀⠀⠈⠙⠋⣼⠰⣿⣿⡥⢀⣸⣿⣿⠃⠀⣴⣿⠇⠆⠎⠀⠀⠀⠀⠀⠀⠀⠀⢣⠰⢸⣿⣇⠀⠸⣿⣿⣧ ⠀⢼⣿⡿⠀⡿⠉⠉
    ⠀⠀⠀⠀⠀⠀⢿⣄⠙⠋⠠⠸⣿⡟⠃⠀⣼⣿⡿⠆⡠⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢃⠙⢿⣿⡇⠀⠘⣿⡿⠀ ⠀⠙⢃⣴⠏
   ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⠛⠿⢷⣦⣬⣅⣀⡀⠙⠛⣡⡼⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⢧⣄⡙⢁⣈⣤⣤⣤⡶⠿⠛⠋⠁
   ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠙⠛⠛⠿⠿⠟⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠛⠛⠛⠛⠉⠁⠀⠀⠀⠀⠀

   Welcome to PUB`LISH, your Oxford pub companion.

See the README file `here`_.

.. _here: https://adgarnier.github.io/beer-app/readme.html

.. toctree::
   :maxdepth: 2
   :caption: Contents:
   
   Your Guide to Pub'lishing <guide>
   Quick Start <quickstart>
   Reference <reference>

